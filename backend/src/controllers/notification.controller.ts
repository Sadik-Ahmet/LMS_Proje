import { Request, Response } from 'express';
import pool from '../config/database';
import fcmService from '../services/fcm.service';

/**
 * Register device token
 * POST /api/v1/notifications/register
 */
export const registerDeviceToken = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { token, platform, deviceName, appVersion } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        if (!token || !platform) {
            return res.status(400).json({ error: 'Token and platform required' });
        }

        if (!['ios', 'android'].includes(platform)) {
            return res.status(400).json({ error: 'Invalid platform. Must be ios or android' });
        }

        // Check if token already exists
        const existing = await pool.query(
            'SELECT id FROM device_tokens WHERE user_id = $1 AND token = $2',
            [userId, token]
        );

        if (existing.rows.length > 0) {
            // Update last_used_at
            await pool.query(
                'UPDATE device_tokens SET last_used_at = NOW(), active = TRUE WHERE id = $1',
                [existing.rows[0].id]
            );
        } else {
            // Insert new token
            await pool.query(
                `INSERT INTO device_tokens (user_id, token, platform, device_name, app_version)
                 VALUES ($1, $2, $3, $4, $5)`,
                [userId, token, platform, deviceName || null, appVersion || null]
            );
        }

        res.json({ message: 'Device token registered successfully' });
    } catch (error) {
        console.error('Register device token error:', error);
        res.status(500).json({ error: 'Failed to register device token' });
    }
};

/**
 * Send notification to user(s)
 * POST /api/v1/notifications/send
 */
export const sendNotification = async (req: Request, res: Response) => {
    try {
        const { userIds, title, body, type, data } = req.body;

        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ error: 'userIds array required' });
        }

        if (!title || !body) {
            return res.status(400).json({ error: 'Title and body required' });
        }

        // Get device tokens for users
        const tokensResult = await pool.query(
            `SELECT dt.token, dt.platform, dt.user_id
             FROM device_tokens dt
             WHERE dt.user_id = ANY($1) AND dt.active = TRUE`,
            [userIds]
        );

        if (tokensResult.rows.length === 0) {
            return res.status(404).json({ error: 'No active device tokens found for these users' });
        }

        const androidTokens = tokensResult.rows
            .filter(t => t.platform === 'android')
            .map(t => t.token);

        // Send via FCM
        let fcmResult = { successCount: 0, failureCount: 0 };
        if (androidTokens.length > 0) {
            fcmResult = await fcmService.sendToMultipleDevices(
                androidTokens,
                title,
                body,
                data
            );
        }

        // TODO: Send via APNS for iOS tokens

        // Save notification history
        for (const userId of userIds) {
            await pool.query(
                `INSERT INTO notifications (user_id, title, body, type, data, delivered)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [userId, title, body, type || null, JSON.stringify(data || {}), fcmResult.successCount > 0]
            );
        }

        res.json({
            message: 'Notifications sent',
            sent: fcmResult.successCount,
            failed: fcmResult.failureCount,
            totalDevices: tokensResult.rows.length,
        });
    } catch (error) {
        console.error('Send notification error:', error);
        res.status(500).json({ error: 'Failed to send notification' });
    }
};

/**
 * Get user notifications
 * GET /api/v1/notifications
 */
export const getUserNotifications = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { page = 1, limit = 20, unreadOnly = false } = req.query;

        if (!userId) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const offset = (Number(page) - 1) * Number(limit);

        let query = `
            SELECT * FROM notifications
            WHERE user_id = $1
        `;

        if (unreadOnly === 'true') {
            query += ' AND read_at IS NULL';
        }

        query += ' ORDER BY sent_at DESC LIMIT $2 OFFSET $3';

        const result = await pool.query(query, [userId, limit, offset]);

        // Get unread count
        const unreadResult = await pool.query(
            'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read_at IS NULL',
            [userId]
        );

        res.json({
            notifications: result.rows,
            unreadCount: parseInt(unreadResult.rows[0].count),
            page: Number(page),
            limit: Number(limit),
        });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Failed to get notifications' });
    }
};

/**
 * Mark notification as read
 * POST /api/v1/notifications/:id/read
 */
export const markAsRead = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const result = await pool.query(
            `UPDATE notifications
             SET read_at = NOW()
             WHERE id = $1 AND user_id = $2 AND read_at IS NULL
             RETURNING id`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Notification not found or already read' });
        }

        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Mark as read error:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
};

/**
 * Mark all notifications as read
 * POST /api/v1/not ifications/read-all
 */
export const markAllAsRead = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const result = await pool.query(
            `UPDATE notifications
             SET read_at = NOW()
             WHERE user_id = $1 AND read_at IS NULL`,
            [userId]
        );

        res.json({
            message: 'All notifications marked as read',
            count: result.rowCount || 0,
        });
    } catch (error) {
        console.error('Mark all as read error:', error);
        res.status(500).json({ error: 'Failed to mark all as read' });
    }
};
