import { Request, Response } from 'express';
import pool from '../config/database';

/**
 * Save or update content progress
 * POST /api/v1/progress
 */
export const saveProgress = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const {
            courseId,
            moduleId,
            contentType,
            contentId,
            progressData,
            completionPercentage,
        } = req.body;

        // Validation
        if (!courseId || !contentType || !contentId) {
            return res.status(400).json({
                error: 'courseId, contentType, and contentId are required',
            });
        }

        // Calculate completion percentage if not provided
        let calcPercentage = completionPercentage || 0;

        if (!completionPercentage && progressData) {
            // Auto-calculate based on content type
            if (contentType === 'video' && progressData.position && progressData.duration) {
                calcPercentage = (progressData.position / progressData.duration) * 100;
            } else if (contentType === 'pdf' && progressData.currentPage && progressData.totalPages) {
                calcPercentage = (progressData.currentPage / progressData.totalPages) * 100;
            } else if (contentType === 'quiz' && progressData.answeredQuestions && progressData.totalQuestions) {
                calcPercentage = (progressData.answeredQuestions / progressData.totalQuestions) * 100;
            }
        }

        // Upsert progress
        const result = await pool.query(
            `INSERT INTO content_progress (
        user_id, course_id, module_id, content_type, content_id,
        progress_data, completion_percentage, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 
        CASE WHEN $7 >= 90 THEN 'completed' 
             WHEN $7 > 0 THEN 'in_progress' 
             ELSE 'not_started' END
      )
      ON CONFLICT (user_id, content_type, content_id)
      DO UPDATE SET
        progress_data = $6,
        completion_percentage = $7,
        module_id = $3,
        status = CASE WHEN $7 >= 90 THEN 'completed'
                      WHEN $7 > 0 THEN 'in_progress'
                      ELSE content_progress.status END,
        updated_at = CURRENT_TIMESTAMP,
        last_accessed_at = CURRENT_TIMESTAMP
      RETURNING *`,
            [
                userId,
                courseId,
                moduleId,
                contentType,
                contentId,
                JSON.stringify(progressData || {}),
                calcPercentage,
            ]
        );

        res.json({
            message: 'Progress saved successfully',
            progress: result.rows[0],
        });
    } catch (error) {
        console.error('Save progress error:', error);
        res.status(500).json({ error: 'Failed to save progress' });
    }
};

/**
 * Get user's progress for specific content
 * GET /api/v1/progress/:contentType/:contentId
 */
export const getProgress = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { contentType, contentId } = req.params;

        const result = await pool.query(
            `SELECT * FROM content_progress
       WHERE user_id = $1 AND content_type = $2 AND content_id = $3`,
            [userId, contentType, contentId]
        );

        if (result.rows.length === 0) {
            return res.json({ progress: null });
        }

        res.json({ progress: result.rows[0] });
    } catch (error) {
        console.error('Get progress error:', error);
        res.status(500).json({ error: 'Failed to get progress' });
    }
};

/**
 * Get user's progress for a course
 * GET /api/v1/progress/course/:courseId
 */
export const getCourseProgress = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { courseId } = req.params;

        const result = await pool.query(
            `SELECT * FROM content_progress
       WHERE user_id = $1 AND course_id = $2
       ORDER BY last_accessed_at DESC`,
            [userId, courseId]
        );

        // Calculate overall course progress
        const totalItems = result.rows.length;
        const completedItems = result.rows.filter((p) => p.status === 'completed').length;
        const avgPercentage =
            totalItems > 0
                ? result.rows.reduce((sum, p) => sum + parseFloat(p.completion_percentage), 0) / totalItems
                : 0;

        res.json({
            courseId,
            progress: result.rows,
            summary: {
                totalItems,
                completedItems,
                overallPercentage: avgPercentage.toFixed(2),
            },
        });
    } catch (error) {
        console.error('Get course progress error:', error);
        res.status(500).json({ error: 'Failed to get course progress' });
    }
};

/**
 * Get user's progress for a module
 * GET /api/v1/progress/module/:moduleId
 */
export const getModuleProgress = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { moduleId } = req.params;

        const result = await pool.query(
            `SELECT * FROM content_progress
       WHERE user_id = $1 AND module_id = $2
       ORDER BY created_at ASC`,
            [userId, moduleId]
        );

        res.json({
            moduleId,
            progress: result.rows,
        });
    } catch (error) {
        console.error('Get module progress error:', error);
        res.status(500).json({ error: 'Failed to get module progress' });
    }
};

/**
 * Get overall user progress summary
 * GET /api/v1/progress/summary
 */
export const getProgressSummary = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;

        const result = await pool.query(
            `SELECT 
        course_id,
        c.title as course_title,
        COUNT(*) as total_items,
        COUNT(*) FILTER (WHERE status = 'completed') as completed_items,
        AVG(completion_percentage) as overall_percentage,
        MIN(first_accessed_at) as started_at,
        MAX(last_accessed_at) as last_activity_at
      FROM content_progress cp
      JOIN courses c ON c.id = cp.course_id
      WHERE cp.user_id = $1
      GROUP BY course_id, c.title
      ORDER BY last_activity_at DESC`,
            [userId]
        );

        res.json({
            courses: result.rows.map((row) => ({
                courseId: row.course_id,
                courseTitle: row.course_title,
                totalItems: parseInt(row.total_items),
                completedItems: parseInt(row.completed_items),
                overallPercentage: parseFloat(row.overall_percentage).toFixed(2),
                startedAt: row.started_at,
                lastActivityAt: row.last_activity_at,
            })),
        });
    } catch (error) {
        console.error('Get progress summary error:', error);
        res.status(500).json({ error: 'Failed to get progress summary' });
    }
};

/**
 * Delete progress (admin only or for testing)
 * DELETE /api/v1/progress/:contentType/:contentId
 */
export const deleteProgress = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { contentType, contentId } = req.params;

        const result = await pool.query(
            `DELETE FROM content_progress
       WHERE user_id = $1 AND content_type = $2 AND content_id = $3
       RETURNING id`,
            [userId, contentType, contentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Progress not found' });
        }

        res.json({ message: 'Progress deleted successfully' });
    } catch (error) {
        console.error('Delete progress error:', error);
        res.status(500).json({ error: 'Failed to delete progress' });
    }
};
