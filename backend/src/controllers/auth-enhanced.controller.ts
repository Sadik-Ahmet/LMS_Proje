import { Request, Response } from 'express';
import pool from '../config/database';
import oauthService from '../services/oauth.service';
import twofaService from '../services/twofa.service';
import { generateTokenPair } from '../utils/jwt.util';
import { cacheService } from '../config/redis';

/**
 * GET /api/v1/auth/oauth/:provider/url
 * Get OAuth authorization URL
 */
export const getOAuthURL = async (req: Request, res: Response) => {
    try {
        const { provider } = req.params;
        const redirectUri = `${process.env.FRONTEND_URL}/auth/callback/${provider}`;

        if (!oauthService.isProviderConfigured(provider)) {
            return res.status(400).json({
                error: `OAuth provider '${provider}' is not configured`,
                availableProviders: oauthService.getConfiguredProviders(),
            });
        }

        const authUrl = await oauthService.getAuthorizationUrl(provider, redirectUri);

        res.json({ authUrl });
    } catch (error) {
        console.error('Get OAuth URL error:', error);
        res.status(500).json({ error: 'Failed to generate OAuth URL' });
    }
};

/**
 * POST /api/v1/auth/oauth/:provider/callback
 * Handle OAuth callback
 */
export const handleOAuthCallback = async (req: Request, res: Response) => {
    const client = await pool.connect();

    try {
        const { provider } = req.params;
        const { code, state } = req.body;

        if (!code || !state) {
            return res.status(400).json({ error: 'Code and state required' });
        }

        // Verify state (CSRF protection)
        const stateData = await oauthService.verifyState(state);

        if (stateData.provider !== provider) {
            return res.status(400).json({ error: 'Provider mismatch' });
        }

        // Exchange code for access token and get user info
        const { userInfo } = await oauthService.exchangeCodeForToken(
            provider,
            code,
            stateData.redirectUri
        );

        // Check if user exists with this OAuth ID
        let user = await client.query(
            'SELECT * FROM users WHERE oauth_provider = $1 AND oauth_id = $2',
            [userInfo.provider, userInfo.id]
        );

        if (user.rows.length === 0) {
            // Check if email already exists
            const existingEmail = await client.query(
                'SELECT id FROM users WHERE email = $1',
                [userInfo.email.toLowerCase()]
            );

            if (existingEmail.rows.length > 0) {
                // Link OAuth to existing account
                await client.query(
                    `UPDATE users 
                     SET oauth_provider = $1, oauth_id = $2, oauth_data = $3
                     WHERE email = $4`,
                    [userInfo.provider, userInfo.id, JSON.stringify(userInfo), userInfo.email.toLowerCase()]
                );

                user = await client.query(
                    'SELECT * FROM users WHERE email = $1',
                    [userInfo.email.toLowerCase()]
                );
            } else {
                // Create new user
                const nameParts = userInfo.name.split(' ');
                const firstName = nameParts[0] || '';
                const lastName = nameParts.slice(1).join(' ') || '';

                user = await client.query(
                    `INSERT INTO users (
                        email, first_name, last_name, role,
                        oauth_provider, oauth_id, oauth_data,
                        is_verified, profile_image_url
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                    RETURNING *`,
                    [
                        userInfo.email.toLowerCase(),
                        firstName,
                        lastName,
                        'student', // Default role
                        userInfo.provider,
                        userInfo.id,
                        JSON.stringify(userInfo),
                        true, // OAuth users are pre-verified
                        userInfo.picture || null,
                    ]
                );
            }
        }

        const userData = user.rows[0];

        // Generate tokens
        const tokens = generateTokenPair({
            userId: userData.id,
            email: userData.email,
            role: userData.role,
        });

        // Save refresh token
        await client.query(
            `INSERT INTO user_sessions (user_id, refresh_token, expires_at, device_info)
             VALUES ($1, $2, NOW() + INTERVAL '30 days', $3)`,
            [userData.id, tokens.refreshToken, JSON.stringify({ userAgent: req.headers['user-agent'] })]
        );

        // Update last login
        await client.query(
            'UPDATE users SET last_login_at = NOW() WHERE id = $1',
            [userData.id]
        );

        res.json({
            message: 'OAuth login successful',
            user: {
                id: userData.id,
                email: userData.email,
                firstName: userData.first_name,
                lastName: userData.last_name,
                role: userData.role,
            },
            tokens,
        });
    } catch (error) {
        console.error('OAuth callback error:', error);
        res.status(500).json({ error: 'OAuth authentication failed' });
    } finally {
        client.release();
    }
};

/**
 * POST /api/v1/auth/2fa/setup
 * Setup TOTP 2FA for user
 */
export const setup2FA = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        // Get user email
        const userResult = await pool.query(
            'SELECT email, totp_enabled FROM users WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = userResult.rows[0];

        if (user.totp_enabled) {
            return res.status(400).json({ error: '2FA already enabled' });
        }

        // Generate TOTP secret and QR code
        const setupData = await twofaService.generateTOTPSecret(user.email);

        // Store secret temporarily in cache (not in DB yet, until verified)
        await cacheService.set(
            `2fa_setup:${userId}`,
            JSON.stringify(setupData),
            60 * 10 // 10 minutes
        );

        res.json({
            qrCode: setupData.qrCode,
            backupCodes: setupData.backupCodes,
            message: 'Scan QR code with your authenticator app and verify with a code',
        });
    } catch (error) {
        console.error('Setup 2FA error:', error);
        res.status(500).json({ error: 'Failed to setup 2FA' });
    }
};

/**
 * POST /api/v1/auth/2fa/verify-setup
 * Verify and enable TOTP 2FA
 */
export const verify2FASetup = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { token } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        if (!token) {
            return res.status(400).json({ error: 'Verification token required' });
        }

        // Get setup data from cache
        const setupDataStr = await cacheService.get(`2fa_setup:${userId}`);
        if (!setupDataStr) {
            return res.status(400).json({ error: 'Setup session expired. Please start over.' });
        }

        const setupData = JSON.parse(setupDataStr);

        // Verify the token
        const isValid = twofaService.verifyTOTP(setupData.secret, token);

        if (!isValid) {
            return res.status(400).json({ error: 'Invalid verification code' });
        }

        // Hash backup codes before storing
        const hashedBackupCodes = twofaService.hashBackupCodes(setupData.backupCodes);

        // Enable 2FA in database
        await pool.query(
            `UPDATE users 
             SET totp_secret = $1, totp_enabled = TRUE, backup_codes = $2
             WHERE id = $3`,
            [setupData.secret, JSON.stringify(hashedBackupCodes), userId]
        );

        // Clear setup cache
        await cacheService.del(`2fa_setup:${userId}`);

        res.json({
            message: '2FA enabled successfully',
            backupCodes: setupData.backupCodes, // Return plain codes one time only
        });
    } catch (error) {
        console.error('Verify 2FA setup error:', error);
        res.status(500).json({ error: 'Failed to verify 2FA setup' });
    }
};

/**
 * POST /api/v1/auth/2fa/verify
 * Verify 2FA code during login
 */
export const verify2FA = async (req: Request, res: Response) => {
    try {
        const { email, token } = req.body;

        if (!email || !token) {
            return res.status(400).json({ error: 'Email and token required' });
        }

        // Get user with 2FA data
        const userResult = await pool.query(
            `SELECT id, email, first_name, last_name, role, 
                    totp_secret, totp_enabled, backup_codes
             FROM users 
             WHERE email = $1 AND totp_enabled = TRUE`,
            [email.toLowerCase()]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found or 2FA not enabled' });
        }

        const user = userResult.rows[0];

        // Try TOTP verification first
        let isValid = twofaService.verifyTOTP(user.totp_secret, token);

        // If TOTP fails, try backup code
        if (!isValid && user.backup_codes) {
            const backupCodes = JSON.parse(user.backup_codes);
            const backupResult = twofaService.verifyHashedBackupCode(backupCodes, token);

            if (backupResult.valid) {
                isValid = true;

                // Update remaining backup codes
                await pool.query(
                    'UPDATE users SET backup_codes = $1 WHERE id = $2',
                    [JSON.stringify(backupResult.remainingCodes), user.id]
                );
            }
        }

        if (!isValid) {
            return res.status(401).json({ error: 'Invalid 2FA code' });
        }

        // Generate tokens
        const tokens = generateTokenPair({
            userId: user.id,
            email: user.email,
            role: user.role,
        });

        // Save refresh token
        await pool.query(
            `INSERT INTO user_sessions (user_id, refresh_token, expires_at, device_info)
             VALUES ($1, $2, NOW() + INTERVAL '30 days', $3)`,
            [user.id, tokens.refreshToken, JSON.stringify({ userAgent: req.headers['user-agent'] })]
        );

        res.json({
            message: '2FA verification successful',
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role,
            },
            tokens,
        });
    } catch (error) {
        console.error('Verify 2FA error:', error);
        res.status(500).json({ error: 'Failed to verify 2FA' });
    }
};

/**
 * POST /api/v1/auth/2fa/disable
 * Disable 2FA for user
 */
export const disable2FA = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { password } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        if (!password) {
            return res.status(400).json({ error: 'Password required to disable 2FA' });
        }

        // Verify password
        const userResult = await pool.query(
            'SELECT password_hash FROM users WHERE id = $1',
            [userId]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const bcrypt = require('bcrypt');
        const isPasswordValid = await bcrypt.compare(password, userResult.rows[0].password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid password' });
        }

        // Disable 2FA
        await pool.query(
            `UPDATE users 
             SET totp_secret = NULL, totp_enabled = FALSE, backup_codes = NULL
             WHERE id = $1`,
            [userId]
        );

        res.json({ message: '2FA disabled successfully' });
    } catch (error) {
        console.error('Disable 2FA error:', error);
        res.status(500).json({ error: 'Failed to disable 2FA' });
    }
};

/**
 * GET /api/v1/auth/providers
 * Get list of configured OAuth providers
 */
export const getConfiguredProviders = async (req: Request, res: Response) => {
    try {
        const providers = oauthService.getConfiguredProviders();

        res.json({
            providers: providers.map(name => ({
                name,
                displayName: name.charAt(0).toUpperCase() + name.slice(1),
            })),
        });
    } catch (error) {
        console.error('Get providers error:', error);
        res.status(500).json({ error: 'Failed to get providers' });
    }
};
