import axios from 'axios';
import { randomBytes } from 'crypto';
import pool from '../config/database';

interface OAuthProvider {
    name: string;
    authUrl: string;
    tokenUrl: string;
    userInfoUrl: string;
    clientId: string;
    clientSecret: string;
    scope: string;
}

interface OAuthUserInfo {
    id: string;
    email: string;
    name: string;
    picture?: string;
    provider: string;
}

class OAuthService {
    private providers: Map<string, OAuthProvider> = new Map();

    constructor() {
        this.initializeProviders();
    }

    private initializeProviders() {
        // Google OAuth 2.0
        if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
            this.providers.set('google', {
                name: 'Google',
                authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
                tokenUrl: 'https://oauth2.googleapis.com/token',
                userInfoUrl: 'https://www.googleapis.com/oauth2/v2/userinfo',
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                scope: 'openid email profile',
            });
        }

        // Microsoft OAuth 2.0
        if (process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET) {
            this.providers.set('microsoft', {
                name: 'Microsoft',
                authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
                tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
                userInfoUrl: 'https://graph.microsoft.com/v1.0/me',
                clientId: process.env.MICROSOFT_CLIENT_ID,
                clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
                scope: 'openid email profile User.Read',
            });
        }
    }

    /**
     * Generate OAuth authorization URL
     * @param provider - 'google' or 'microsoft'
     * @param redirectUri - Callback URL after auth
     * @returns Authorization URL
     */
    async getAuthorizationUrl(provider: string, redirectUri: string): Promise<string> {
        const config = this.providers.get(provider);
        if (!config) {
            throw new Error(`OAuth provider '${provider}' not configured`);
        }

        // Generate and store state for CSRF protection
        const state = randomBytes(32).toString('hex');
        await this.storeState(state, provider, redirectUri);

        const params = new URLSearchParams({
            client_id: config.clientId,
            redirect_uri: redirectUri,
            response_type: 'code',
            scope: config.scope,
            state,
        });

        return `${config.authUrl}?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     * @param provider - OAuth provider
     * @param code - Authorization code
     * @param redirectUri - Same redirect URI used in authorization
     * @returns Access token and user info
     */
    async exchangeCodeForToken(
        provider: string,
        code: string,
        redirectUri: string
    ): Promise<{ accessToken: string; userInfo: OAuthUserInfo }> {
        const config = this.providers.get(provider);
        if (!config) {
            throw new Error(`OAuth provider '${provider}' not configured`);
        }

        try {
            // Exchange code for token
            const tokenResponse = await axios.post(config.tokenUrl, {
                client_id: config.clientId,
                client_secret: config.clientSecret,
                code,
                redirect_uri: redirectUri,
                grant_type: 'authorization_code',
            }, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });

            const accessToken = tokenResponse.data.access_token;

            // Fetch user info
            const userInfo = await this.fetchUserInfo(provider, accessToken);

            return { accessToken, userInfo };
        } catch (error: any) {
            console.error('OAuth token exchange error:', error.response?.data || error);
            throw new Error('Failed to exchange authorization code');
        }
    }

    /**
     * Fetch user information from OAuth provider
     * @param provider - OAuth provider
     * @param accessToken - Access token
     */
    private async fetchUserInfo(provider: string, accessToken: string): Promise<OAuthUserInfo> {
        const config = this.providers.get(provider);
        if (!config) {
            throw new Error(`OAuth provider '${provider}' not configured`);
        }

        try {
            const response = await axios.get(config.userInfoUrl, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            const data = response.data;

            // Normalize user info format
            if (provider === 'google') {
                return {
                    id: data.id,
                    email: data.email,
                    name: data.name,
                    picture: data.picture,
                    provider: 'google',
                };
            } else if (provider === 'microsoft') {
                return {
                    id: data.id,
                    email: data.mail || data.userPrincipalName,
                    name: data.displayName,
                    provider: 'microsoft',
                };
            }

            throw new Error('Unknown provider format');
        } catch (error) {
            console.error('Fetch user info error:', error);
            throw new Error('Failed to fetch user information');
        }
    }

    /**
     * Verify OAuth state (CSRF protection)
     * @param state - State parameter from callback
     * @returns Provider and redirect URI
     */
    async verifyState(state: string): Promise<{ provider: string; redirectUri: string }> {
        const result = await pool.query(
            'SELECT provider, redirect_uri FROM oauth_states WHERE state = $1 AND expires_at > NOW()',
            [state]
        );

        if (result.rows.length === 0) {
            throw new Error('Invalid or expired state');
        }

        // Delete used state
        await pool.query('DELETE FROM oauth_states WHERE state = $1', [state]);

        return {
            provider: result.rows[0].provider,
            redirectUri: result.rows[0].redirect_uri,
        };
    }

    /**
     * Store OAuth state for verification
     * @param state - Random state string
     * @param provider - OAuth provider
     * @param redirectUri - Redirect URI
     */
    private async storeState(state: string, provider: string, redirectUri: string): Promise<void> {
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await pool.query(
            'INSERT INTO oauth_states (state, provider, redirect_uri, expires_at) VALUES ($1, $2, $3, $4)',
            [state, provider, redirectUri, expiresAt]
        );
    }

    /**
     * Cleanup expired states (should be run periodically)
     */
    async cleanupExpiredStates(): Promise<void> {
        await pool.query('DELETE FROM oauth_states WHERE expires_at < NOW()');
    }

    /**
     * Check if provider is configured
     * @param provider - Provider name
     */
    isProviderConfigured(provider: string): boolean {
        return this.providers.has(provider);
    }

    /**
     * Get list of configured providers
     */
    getConfiguredProviders(): string[] {
        return Array.from(this.providers.keys());
    }
}

export default new OAuthService();
