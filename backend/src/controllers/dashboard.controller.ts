import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get user dashboard summary
 * GET /api/v1/dashboard
 */
export const getDashboardSummary = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;

        const result = await pool.query(
            'SELECT * FROM user_dashboard_summary WHERE user_id = $1',
            [userId]
        );

        // Get recent activity
        const recentActivity = await pool.query(
            `SELECT 'enrollment' as type, c.title as title, e.enrolled_at as created_at
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.user_id = $1
       UNION ALL
       SELECT 'certificate' as type, c.title, cert.completion_date as created_at
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       WHERE cert.user_id = $1
       UNION ALL
       SELECT 'badge' as type, b.name, ub.awarded_at as created_at
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = $1
       ORDER BY created_at DESC
       LIMIT 10`,
            [userId]
        );

        res.json({
            summary: result.rows[0] || {},
            recentActivity: recentActivity.rows,
        });
    } catch (error) {
        console.error('Get dashboard summary error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard' });
    }
};

/**
 * Add course bookmark
 * POST /api/v1/bookmarks/courses/:courseId
 */
export const addCourseBookmark = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId;
        const { notes } = req.body;

        await pool.query(
            `INSERT INTO course_bookmarks (user_id, course_id, notes)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, course_id) DO UPDATE SET notes = $3`,
            [userId, courseId, notes || null]
        );

        res.json({ message: 'Course bookmarked successfully' });
    } catch (error) {
        console.error('Add bookmark error:', error);
        res.status(500).json({ error: 'Failed to bookmark course' });
    }
};

/**
 * Remove course bookmark
 * DELETE /api/v1/bookmarks/courses/:courseId
 */
export const removeCourseBookmark = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId;

        await pool.query(
            'DELETE FROM course_bookmarks WHERE user_id = $1 AND course_id = $2',
            [userId, courseId]
        );

        res.json({ message: 'Bookmark removed successfully' });
    } catch (error) {
        console.error('Remove bookmark error:', error);
        res.status(500).json({ error: 'Failed to remove bookmark' });
    }
};

/**
 * Get user bookmarks
 * GET /api/v1/bookmarks/courses
 */
export const getUserBookmarks = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;

        const result = await pool.query(
            `SELECT cb.*, c.title, c.description, c.thumbnail_url, c.instructor_id,
        u.first_name || ' ' || u.last_name as instructor_name
       FROM course_bookmarks cb
       JOIN courses c ON cb.course_id = c.id
       JOIN users u ON c.instructor_id = u.id
       WHERE cb.user_id = $1
       ORDER BY cb.created_at DESC`,
            [userId]
        );

        res.json({ bookmarks: result.rows });
    } catch (error) {
        console.error('Get bookmarks error:', error);
        res.status(500).json({ error: 'Failed to fetch bookmarks' });
    }
};

/**
 * Create learning goal
 * POST /api/v1/goals
 */
export const createLearningGoal = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        const { title, description, targetType, targetValue, targetDate, priority } = req.body;

        if (!title || !targetType) {
            res.status(400).json({ error: 'Title and target type are required' });
            return;
        }

        const result = await pool.query(
            `INSERT INTO learning_goals (user_id, title, description, target_type, target_value, target_date, priority)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
            [userId, title, description, targetType, targetValue, targetDate, priority || 'medium']
        );

        res.status(201).json({
            message: 'Goal created successfully',
            goal: result.rows[0],
        });
    } catch (error) {
        console.error('Create goal error:', error);
        res.status(500).json({ error: 'Failed to create goal' });
    }
};

/**
 * Get user goals
 * GET /api/v1/goals
 */
export const getUserGoals = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        const { status = 'active' } = req.query;

        let query = 'SELECT * FROM learning_goals WHERE user_id = $1';

        if (status === 'active') {
            query += ' AND is_completed = false';
        } else if (status === 'completed') {
            query += ' AND is_completed = true';
        }

        query += ' ORDER BY priority DESC, target_date ASC NULLS LAST';

        const result = await pool.query(query, [userId]);

        res.json({ goals: result.rows });
    } catch (error) {
        console.error('Get goals error:', error);
        res.status(500).json({ error: 'Failed to fetch goals' });
    }
};

/**
 * Update goal
 * PUT /api/v1/goals/:goalId
 */
export const updateGoal = async (req: Request, res: Response): Promise<void> => {
    try {
        const { goalId } = req.params;
        const userId = req.user?.userId;
        const { isCompleted, ...updates } = req.body;

        const result = await pool.query(
            `UPDATE learning_goals
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           target_date = COALESCE($3, target_date),
           priority = COALESCE($4, priority),
           is_completed = COALESCE($5, is_completed),
           completed_at = CASE WHEN $5 = true THEN CURRENT_TIMESTAMP ELSE completed_at END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
            [updates.title, updates.description, updates.targetDate, updates.priority, isCompleted, goalId, userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Goal not found' });
            return;
        }

        res.json({ message: 'Goal updated successfully', goal: result.rows[0] });
    } catch (error) {
        console.error('Update goal error:', error);
        res.status(500).json({ error: 'Failed to update goal' });
    }
};

/**
 * Log study session
 * POST /api/v1/study-sessions
 */
export const logStudySession = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        const { courseId, startedAt, endedAt, activityType, notes } = req.body;

        const durationMinutes = endedAt && startedAt
            ? Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60000)
            : null;

        const result = await pool.query(
            `INSERT INTO study_sessions (user_id, course_id, started_at, ended_at, duration_minutes, activity_type, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
            [userId, courseId, startedAt, endedAt, durationMinutes, activityType, notes]
        );

        res.status(201).json({
            message: 'Study session logged',
            session: result.rows[0],
        });
    } catch (error) {
        console.error('Log study session error:', error);
        res.status(500).json({ error: 'Failed to log study session' });
    }
};

/**
 * Get study statistics
 * GET /api/v1/study-sessions/stats
 */
export const getStudyStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        const { period = '30' } = req.query; // days

        const result = await pool.query(
            `SELECT 
        COUNT(*) as total_sessions,
        COALESCE(SUM(duration_minutes), 0) as total_minutes,
        COALESCE(AVG(duration_minutes), 0)::INT as avg_minutes_per_session,
        COUNT(DISTINCT course_id) as courses_studied,
        COUNT(DISTINCT DATE(started_at)) as days_active
       FROM study_sessions
       WHERE user_id = $1 AND started_at >= CURRENT_DATE - INTERVAL '${period} days'`,
            [userId]
        );

        res.json({ stats: result.rows[0] });
    } catch (error) {
        console.error('Get study stats error:', error);
        res.status(500).json({ error: 'Failed to fetch study stats' });
    }
};
