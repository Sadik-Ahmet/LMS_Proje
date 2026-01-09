import express from 'express';
import {
    getAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    getUserNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from '../controllers/announcement.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Announcements
router.get('/announcements', getAnnouncements);

router.post(
    '/announcements',
    authenticateToken,
    requireRole(['admin', 'super_admin', 'instructor']),
    createAnnouncement
);

router.put(
    '/announcements/:id',
    authenticateToken,
    requireRole(['admin', 'super_admin', 'instructor']),
    updateAnnouncement
);

router.delete(
    '/announcements/:id',
    authenticateToken,
    requireRole(['admin', 'super_admin']),
    deleteAnnouncement
);

// User Notifications
router.get('/notifications', authenticateToken, getUserNotifications);
router.put('/notifications/:id/read', authenticateToken, markNotificationRead);
router.put('/notifications/read-all', authenticateToken, markAllNotificationsRead);

export default router;
