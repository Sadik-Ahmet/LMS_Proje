import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JWTPayload } from '../utils/jwt.util';
import { cacheService } from '../config/redis';

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: JWTPayload;
        }
    }
}

/**
 * Middleware to verify JWT token from Authorization header
 */
export const authenticateToken = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            console.log('Middleware 401: No token provided. Headers:', req.headers);
            res.status(401).json({ error: 'Access token required' });
            return;
        }

        // Check if token is blacklisted (logged out)
        const isBlacklisted = await cacheService.exists(`blacklist:${token}`);
        if (isBlacklisted) {
            console.log('Middleware 401: Token is blacklisted');
            res.status(401).json({ error: 'Token has been revoked' });
            return;
        }

        // Verify token
        const user = verifyAccessToken(token);
        req.user = user;
        next();
    } catch (error: any) {
        res.status(403).json({ error: 'Invalid or expired token' });
        return;
    }
};

/**
 * Middleware to check if user has required role(s)
 * Usage: requireRole(['admin', 'instructor'])
 */
export const requireRole = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        const userRole = req.user.role;

        // Super admin bypasses all role checks
        if (userRole === 'super_admin') {
            next();
            return;
        }

        if (!allowedRoles.includes(userRole)) {
            res.status(403).json({
                error: 'Insufficient permissions',
                required: allowedRoles,
                current: userRole,
            });
            return;
        }

        next();
    };
};

/**
 * Optional authentication - doesn't fail if no token provided
 */
export const optionalAuth = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];

        if (token) {
            const user = verifyAccessToken(token);
            req.user = user;
        }
    } catch (error) {
        // Ignore errors, continue without user
    }
    next();
};
