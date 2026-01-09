import { Request, Response, NextFunction } from 'express';

export interface SebRequest extends Request {
    isSeb?: boolean;
}

/**
 * Middleware to require Safe Exam Browser
 * Checking for X-SafeExamBrowser-RequestHash header
 */
export const requireSeb = (req: SebRequest, res: Response, next: NextFunction): void => {
    const sebHash = req.headers['x-safeexambrowser-requesthash'];

    if (!sebHash) {
        // For development, we might allow bypassing via a query param or env var
        if (process.env.NODE_ENV === 'development' && req.query.debug_seb === 'true') {
            req.isSeb = false;
            next();
            return;
        }

        res.status(403).json({
            error: 'Access Denied: Safe Exam Browser Required',
            message: 'This exam can only be accessed using Safe Exam Browser.'
        });
        return;
    }

    // TODO: Verify the hash against specific Exam Key if needed (Stage 2)
    // For now, presence check acts as basic verification (Stage 1)

    req.isSeb = true;
    next();
};
