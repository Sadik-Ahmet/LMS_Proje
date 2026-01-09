import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import {
    registerDeviceToken,
    sendNotification,
    getUserNotifications,
    markAsRead,
    markAllAsRead,
} from '../controllers/notification.controller';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * @route   POST /api/v1/notifications/register
 * @desc    Register device token for push notifications
 * @access  Private
 */
router.post('/register', registerDeviceToken);

/**
 * @route   POST /api/v1/notifications/send
 * @desc    Send notification to users (admin/instructor only)
 * @access  Private (Admin, Instructor)
 */
router.post('/send', sendNotification);

/**
 * @route   GET /api/v1/notifications
 * @desc    Get user notifications
 * @access  Private
 */
router.get('/', getUserNotifications);

/**
 * @route   POST /api/v1/notifications/:id/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.post('/:id/read', markAsRead);

/**
 * @route   POST /api/v1/notifications/read-all
 * @desc    Mark all notifications as read
 * @access  Private
 */
router.post('/read-all', markAllAsRead);

export default router;
