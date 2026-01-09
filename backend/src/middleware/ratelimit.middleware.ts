import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

// Sözleşme: 100 request / 15 dakika
const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'); // 15 minutes
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100');

/**
 * General API rate limiter
 */
export const apiLimiter = rateLimit({
    windowMs,
    max: maxRequests,
    message: {
        error: 'Too many requests from this IP, please try again later',
        retryAfter: Math.ceil(windowMs / 1000 / 60), // minutes
    },
    standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
    legacyHeaders: false, // Disable `X-RateLimit-*` headers
});

// More strict limiter for authentication endpoints (development-friendly)
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: process.env.NODE_ENV === 'production' ? 5 : 20, // 20 requests in dev, 5 in production
    message: 'Too many authentication attempts, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Don't count successful requests
});

/**
 * Upload rate limiter
 */
export const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50, // 50 uploads per hour
    message: {
        error: 'Upload limit exceeded, please try again later',
    },
});
