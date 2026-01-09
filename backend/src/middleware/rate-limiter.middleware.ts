import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

/**
 * Rate Limiting Middleware
 * Protects API endpoints from abuse and DDoS attacks
 * Contract requirement: Rate Limiting - 0.6 points
 */

// General API rate limiter - 100 requests per 15 minutes
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.',
        retryAfter: '15 minutes'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    handler: (req: Request, res: Response) => {
        res.status(429).json({
            error: 'Too many requests',
            message: 'You have exceeded the rate limit. Please try again later.'
        });
    }
});

// Strict rate limiter for authentication endpoints - 50 requests per 5 minutes (increased for development)
export const authLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 50, // Limit each IP to 50 login requests per windowMs
    skipSuccessfulRequests: false,
    message: {
        error: 'Too many authentication attempts, please try again later.',
        retryAfter: '5 minutes'
    },
    handler: (req: Request, res: Response) => {
        res.status(429).json({
            error: 'Too many login attempts',
            message: 'Your account has been temporarily locked due to too many failed login attempts. Please try again in 5 minutes.'
        });
    }
});

// Moderate rate limiter for registration - 3 registrations per hour
export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3,
    message: {
        error: 'Too many accounts created from this IP, please try again later.',
        retryAfter: '1 hour'
    },
    handler: (req: Request, res: Response) => {
        res.status(429).json({
            error: 'Registration limit exceeded',
            message: 'Too many registration attempts from this IP. Please try again in 1 hour.'
        });
    }
});

// Upload rate limiter - 10 uploads per 15 minutes
export const uploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        error: 'Too many upload requests, please try again later.',
        retryAfter: '15 minutes'
    }
});

// Quiz submission limiter - 20 submissions per hour
export const quizLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: {
        error: 'Too many quiz submissions, please try again later.',
        retryAfter: '1 hour'
    }
});
