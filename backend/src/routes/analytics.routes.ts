import express from 'express';
import {
    getPlatformOverview,
    getCourseAnalytics,
    getStudentProgress,
    getEngagementMetrics,
    exportReport,
} from '../controllers/analytics.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Platform overview (Admin only)
router.get(
    '/analytics/overview',
    authenticateToken,
    requireRole(['admin', 'super_admin']),
    getPlatformOverview
);

// Course analytics (Admin/Instructor)
router.get(
    '/analytics/courses/:courseId',
    authenticateToken,
    requireRole(['admin', 'super_admin', 'instructor']),
    getCourseAnalytics
);

// Student progress (Admin/Instructor or own data)
router.get(
    '/analytics/students/:userId',
    authenticateToken,
    getStudentProgress
);

// Engagement metrics (Admin only)
router.get(
    '/analytics/engagement',
    authenticateToken,
    requireRole(['admin', 'super_admin']),
    getEngagementMetrics
);

// Export reports (Admin only)
router.get(
    '/analytics/export/:type',
    authenticateToken,
    requireRole(['admin', 'super_admin']),
    exportReport
);

export default router;
