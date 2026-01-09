import express from 'express';
import * as authController from '../controllers/auth.controller';
import * as authEnhancedController from '../controllers/auth-enhanced.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { authLimiter, registerLimiter } from '../middleware/rate-limiter.middleware';

const router = express.Router();

/**
 * @route POST /api/v1/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', registerLimiter, authController.register);

/**
 * @route POST /api/v1/auth/login
 * @desc User login
 * @access Public
 */
router.post('/login', authLimiter, authController.login);

/**
 * @route POST /api/v1/auth/logout
 * @desc Logout user
 * @access Private
 */
router.post('/logout', authenticateToken, authController.logout);

/**
 * @route POST /api/v1/auth/refresh
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh', authController.refreshToken);

/**
 * @route GET /api/v1/auth/me
 * @desc Get current user profile
 * @access Private
 */
router.get('/me', authenticateToken, authController.getCurrentUser);

// ===== OAuth 2.0 Routes =====

/**
 * @route GET /api/v1/auth/providers
 * @desc Get configured OAuth providers
 * @access Public
 */
router.get('/providers', authEnhancedController.getConfiguredProviders);

/**
 * @route GET /api/v1/auth/oauth/:provider/url
 * @desc Get OAuth authorization URL
 * @access Public
 */
router.get('/oauth/:provider/url', authEnhancedController.getOAuthURL);

/**
 * @route POST /api/v1/auth/oauth/:provider/callback
 * @desc Handle OAuth callback
 * @access Public
 */
router.post('/oauth/:provider/callback', authLimiter, authEnhancedController.handleOAuthCallback);

// ===== 2FA Routes =====

/**
 * @route POST /api/v1/auth/2fa/setup
 * @desc Setup TOTP 2FA
 * @access Private
 */
router.post('/2fa/setup', authenticateToken, authEnhancedController.setup2FA);

/**
 * @route POST /api/v1/auth/2fa/verify-setup
 * @desc Verify and enable 2FA
 * @access Private
 */
router.post('/2fa/verify-setup', authenticateToken, authEnhancedController.verify2FASetup);

/**
 * @route POST /api/v1/auth/2fa/verify
 * @desc Verify 2FA code during login
 * @access Public
 */
router.post('/2fa/verify', authLimiter, authEnhancedController.verify2FA);

/**
 * @route POST /api/v1/auth/2fa/disable
 * @desc Disable 2FA
 * @access Private
 */
router.post('/2fa/disable', authenticateToken, authEnhancedController.disable2FA);

export default router;

