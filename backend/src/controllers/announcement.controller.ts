import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get all announcements (filtered by course or system-wide)
 * GET /api/v1/announcements
 */
export const getAnnouncements = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId, type, limit = 50 } = req.query;

        let query = `
      SELECT 
        a.id, a.title, a.content, a.type, a.priority,
        a.course_id, a.published_at, a.expires_at, a.attachment_url,
        u.first_name || ' ' || u.last_name as author_name
      FROM announcements a
      JOIN users u ON a.author_id = u.id
      WHERE a.is_published = true 
        AND a.deleted_at IS NULL
        AND (a.expires_at IS NULL OR a.expires_at > CURRENT_TIMESTAMP)
    `;

        const params: any[] = [];

        if (courseId) {
            params.push(courseId);
            query += ` AND a.course_id = $${params.length}`;
        }

        if (type) {
            params.push(type);
            query += ` AND a.type = $${params.length}`;
        }

        params.push(limit);
        query += ` ORDER BY a.priority DESC, a.published_at DESC LIMIT $${params.length}`;

        const result = await pool.query(query, params);

        res.json({
            announcements: result.rows,
            total: result.rows.length,
        });
    } catch (error) {
        console.error('Get announcements error:', error);
        res.status(500).json({ error: 'Failed to fetch announcements' });
    }
};

/**
 * Create announcement (Admin/Instructor only)
 * POST /api/v1/announcements
 */
export const createAnnouncement = async (req: Request, res: Response): Promise<void> => {
    try {
        const {
            title,
            content,
            type = 'course',
            priority = 'normal',
            courseId,
            isPublished = false,
            expiresAt,
        } = req.body;

        const userId = req.user?.userId;

        if (!title || !content) {
            res.status(400).json({ error: 'Title and content are required' });
            return;
        }

        const result = await pool.query(
            `INSERT INTO announcements 
        (title, content, type, priority, course_id, author_id, is_published, published_at, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
            [
                title,
                content,
                type,
                priority,
                courseId || null,
                userId,
                isPublished,
                isPublished ? new Date() : null,
                expiresAt || null,
            ]
        );

        res.status(201).json({
            message: 'Announcement created successfully',
            announcement: result.rows[0],
        });
    } catch (error) {
        console.error('Create announcement error:', error);
        res.status(500).json({ error: 'Failed to create announcement' });
    }
};

/**
 * Update announcement
 * PUT /api/v1/announcements/:id
 */
export const updateAnnouncement = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { title, content, type, priority, isPublished, expiresAt } = req.body;

        const result = await pool.query(
            `UPDATE announcements 
       SET title = COALESCE($1, title),
           content = COALESCE($2, content),
           type = COALESCE($3, type),
           priority = COALESCE($4, priority),
           is_published = COALESCE($5, is_published),
           published_at = CASE WHEN $5 = true AND is_published = false THEN CURRENT_TIMESTAMP ELSE published_at END,
           expires_at = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7 AND deleted_at IS NULL
       RETURNING *`,
            [title, content, type, priority, isPublished, expiresAt, id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Announcement not found' });
            return;
        }

        res.json({
            message: 'Announcement updated successfully',
            announcement: result.rows[0],
        });
    } catch (error) {
        console.error('Update announcement error:', error);
        res.status(500).json({ error: 'Failed to update announcement' });
    }
};

/**
 * Delete announcement (soft delete)
 * DELETE /api/v1/announcements/:id
 */
export const deleteAnnouncement = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        await pool.query(
            'UPDATE announcements SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1',
            [id]
        );

        res.json({ message: 'Announcement deleted successfully' });
    } catch (error) {
        console.error('Delete announcement error:', error);
        res.status(500).json({ error: 'Failed to delete announcement' });
    }
};

/**
 * Get user notifications
 * GET /api/v1/notifications
 */
export const getUserNotifications = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        const { unreadOnly = false, limit = 50 } = req.query;

        let query = `
      SELECT id, title, message, type, entity_type, entity_id, action_url,
             is_read, read_at, created_at
      FROM notifications
      WHERE user_id = $1
    `;

        if (unreadOnly === 'true') {
            query += ' AND is_read = false';
        }

        query += ` ORDER BY created_at DESC LIMIT $2`;

        const result = await pool.query(query, [userId, limit]);

        // Count unread
        const unreadResult = await pool.query(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = false',
            [userId]
        );

        res.json({
            notifications: result.rows,
            unreadCount: parseInt(unreadResult.rows[0].count),
        });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
};

/**
 * Mark notification as read
 * PUT /api/v1/notifications/:id/read
 */
export const markNotificationRead = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        await pool.query(
            `UPDATE notifications 
       SET is_read = true, read_at = CURRENT_TIMESTAMP 
       WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        res.json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Mark notification read error:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
};

/**
 * Mark all notifications as read
 * PUT /api/v1/notifications/read-all
 */
export const markAllNotificationsRead = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;

        await pool.query(
            `UPDATE notifications 
       SET is_read = true, read_at = CURRENT_TIMESTAMP 
       WHERE user_id = $1 AND is_read = false`,
            [userId]
        );

        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        console.error('Mark all notifications read error:', error);
        res.status(500).json({ error: 'Failed to mark all notifications as read' });
    }
};
