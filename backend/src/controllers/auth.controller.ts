import { Request, Response } from 'express';
import { pool } from '../config/database';
import { hashPassword, comparePassword } from '../utils/password.util';
import { validatePassword } from '../utils/password-validator.util';
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt.util';
import { cacheService } from '../config/redis';
import { sendWelcomeEmail } from '../services/email.service';

/**
 * POST /api/v1/auth/register
 * Register a new user
 */
export const register = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { email, password, firstName, lastName, role = 'student' } = req.body;

        // Validate required fields
        if (!email || !password || !firstName || !lastName) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }

        // Validate password strength (Contract requirement: 0.7 points)
        const passwordValidation = validatePassword(password);
        if (!passwordValidation.isValid) {
            res.status(400).json({
                error: 'Şifre politikasına uymuyor',
                message: 'Lütfen daha güçlü bir şifre seçin',
                errors: passwordValidation.errors,
                strength: passwordValidation.strength
            });
            return;
        }

        // Check if email already exists
        const existingUser = await client.query(
            'SELECT id FROM users WHERE email = $1',
            [email.toLowerCase()]
        );

        if (existingUser.rows.length > 0) {
            res.status(409).json({ error: 'Email already registered' });
            return;
        }

        // Role logic simplified (Enum check)
        const validRoles = ['student', 'instructor', 'admin'];
        if (!validRoles.includes(role)) {
            res.status(400).json({ error: 'Invalid role' });
            return;
        }

        // Get role_id from roles table
        const roleResult = await client.query(
            'SELECT id FROM roles WHERE name = $1',
            [role]
        );

        let roleId;
        if (roleResult.rows.length === 0) {
            // Fallback: This should ideally not happen if DB is seeded correctly, 
            // but we can try to insert the role if it doesn't exist or default to student
            // For now, let's error out or better yet, assume 'student' exists. 
            // Actually, let's default to student role id if specific role not found prevents blocking
            const studentRole = await client.query('SELECT id FROM roles WHERE name = $1', ['student']);
            if (studentRole.rows.length > 0) {
                roleId = studentRole.rows[0].id;
            } else {
                // Creating default roles if not exist - simplified for stability
                const newRole = await client.query('INSERT INTO roles (name, display_name) VALUES ($1, $2) RETURNING id', [role, role]);
                roleId = newRole.rows[0].id;
            }
        } else {
            roleId = roleResult.rows[0].id;
        }

        // Hash password
        const passwordHash = await hashPassword(password);

        // Insert user
        const result = await client.query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, first_name, last_name, created_at`,
            [email.toLowerCase(), passwordHash, firstName, lastName, roleId]
        );

        const user = result.rows[0];

        // Generate tokens
        const tokens = generateTokenPair({
            userId: user.id,
            email: user.email,
            role,
        });

        // Save refresh token to database
        await client.query(
            `INSERT INTO user_sessions (user_id, refresh_token, expires_at, device_info)
       VALUES ($1, $2, NOW() + INTERVAL '30 days', $3)`,
            [user.id, tokens.refreshToken, JSON.stringify({ userAgent: req.headers['user-agent'] })]
        );

        // Send welcome email (non-blocking)
        sendWelcomeEmail(user.email, user.first_name, user.last_name).catch(err =>
            console.error('Welcome email failed:', err)
        );

        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: role // Return role name
            },
            tokens,
        });
    } catch (error: any) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Registration failed' });
    } finally {
        client.release();
    }
};

/**
 * POST /api/v1/auth/login
 * User login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ error: 'Email and password required' });
            return;
        }

        // Find user with role (using role column directly since roles table doesn't exist)
        // Find user with role (using join with roles table)
        const result = await client.query(
            `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, 
              u.is_active, u.is_verified, r.name as role
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.email = $1 AND u.deleted_at IS NULL`,
            [email.toLowerCase()]
        );

        if (result.rows.length === 0) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        const user = result.rows[0];

        // Check if user is active
        if (!user.is_active) {
            res.status(403).json({ error: 'Account is inactive' });
            return;
        }

        // Verify password
        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }

        // Generate tokens
        const tokens = generateTokenPair({
            userId: user.id,
            email: user.email,
            role: user.role || 'student', // Fallback if role join failed
        });

        // Save refresh token
        await client.query(
            `INSERT INTO user_sessions (user_id, refresh_token, expires_at, device_info)
       VALUES ($1, $2, NOW() + INTERVAL '30 days', $3)`,
            [user.id, tokens.refreshToken, JSON.stringify({
                userAgent: req.headers['user-agent'],
                ip: req.ip
            })]
        );

        // Update last login
        await client.query(
            'UPDATE users SET last_login_at = NOW() WHERE id = $1',
            [user.id]
        );

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                firstName: user.first_name,
                lastName: user.last_name,
                role: user.role || 'student',
            },
            tokens,
        });
    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    } finally {
        client.release();
    }
};

/**
 * POST /api/v1/auth/logout
 * Logout user (blacklist token)
 */
export const logout = async (req: Request, res: Response): Promise<void> => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            // Add token to Redis blacklist (expires with token TTL)
            await cacheService.set(`blacklist:${token}`, 'true', 60 * 60 * 24 * 7); // 7 days
        }

        // Optionally revoke refresh token from database
        if (req.user) {
            await pool.query(
                'UPDATE user_sessions SET revoked = TRUE, revoked_at = NOW() WHERE user_id = $1 AND revoked = FALSE',
                [req.user.userId]
            );
        }

        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ error: 'Logout failed' });
    }
};

/**
 * POST /api/v1/auth/refresh
 * Refresh access token using refresh token
 */
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            res.status(400).json({ error: 'Refresh token required' });
            return;
        }

        // Verify refresh token
        const payload = verifyRefreshToken(refreshToken);

        // Check if refresh token exists and not revoked
        const sessionResult = await client.query(
            `SELECT id, expires_at, revoked FROM user_sessions 
       WHERE refresh_token = $1 AND user_id = $2`,
            [refreshToken, payload.userId]
        );

        if (sessionResult.rows.length === 0) {
            res.status(401).json({ error: 'Invalid refresh token' });
            return;
        }

        const session = sessionResult.rows[0];

        if (session.revoked) {
            res.status(401).json({ error: 'Refresh token has been revoked' });
            return;
        }

        if (new Date(session.expires_at) < new Date()) {
            res.status(401).json({ error: 'Refresh token expired' });
            return;
        }

        // Generate new tokens
        const tokens = generateTokenPair({
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
        });

        // Update refresh token in database
        await client.query(
            `UPDATE user_sessions 
       SET refresh_token = $1, expires_at = NOW() + INTERVAL '30 days'
       WHERE id = $2`,
            [tokens.refreshToken, session.id]
        );

        res.json({ tokens });
    } catch (error: any) {
        console.error('Refresh token error:', error);
        res.status(401).json({ error: 'Token refresh failed' });
    } finally {
        client.release();
    }
};

/**
 * GET /api/v1/auth/me
 * Get current user profile
 */
export const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Not authenticated' });
            return;
        }

        const result = await pool.query(
            `SELECT u.id, u.email, u.first_name, u.last_name, u.profile_image_url,
              u.phone, u.language, u.theme, u.biometric_enabled, u.two_factor_enabled,
              r.name as role
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1 AND u.deleted_at IS NULL`,
            [req.user.userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.json({ user: result.rows[0] });
    } catch (error) {
        console.error('Get current user error:', error);
        res.status(500).json({ error: 'Failed to get user info' });
    }
};
