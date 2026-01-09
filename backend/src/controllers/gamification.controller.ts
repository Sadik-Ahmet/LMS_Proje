import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get user badges
 * GET /api/v1/users/:userId/badges
 */
export const getUserBadges = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;

        const result = await pool.query(
            `SELECT ub.*, b.name, b.description, b.icon_url, b.color, b.rarity, b.points
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = $1
       ORDER BY ub.awarded_at DESC`,
            [userId]
        );

        res.json({
            badges: result.rows,
            total: result.rows.length,
        });
    } catch (error) {
        console.error('Get user badges error:', error);
        res.status(500).json({ error: 'Failed to fetch badges' });
    }
};

/**
 * Get user points and stats
 * GET /api/v1/users/:userId/points
 */
export const getUserPoints = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;

        const result = await pool.query(
            'SELECT * FROM user_points WHERE user_id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            // Create default record
            await pool.query(
                'INSERT INTO user_points (user_id) VALUES ($1)',
                [userId]
            );
            res.json({
                total_points: 0,
                level: 1,
                current_streak: 0,
                longest_streak: 0,
            });
            return;
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get user points error:', error);
        res.status(500).json({ error: 'Failed to fetch points' });
    }
};

/**
 * Get leaderboard
 * GET /api/v1/gamification/leaderboard
 */
export const getLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
        const { limit = 20, timeFrame = 'all' } = req.query;

        let query = `
      SELECT 
        up.user_id,
        u.first_name || ' ' || u.last_name as name,
        u.profile_image_url,
        up.total_points,
        up.level,
        up.current_streak,
        (SELECT COUNT(*) FROM user_badges WHERE user_id = up.user_id) as badge_count
      FROM user_points up
      JOIN users u ON up.user_id = u.id
      WHERE u.is_active = true AND u.deleted_at IS NULL
    `;

        // Add time frame filter if needed
        if (timeFrame === 'week') {
            query += ` AND up.updated_at >= DATE_TRUNC('week', CURRENT_DATE)`;
        } else if (timeFrame === 'month') {
            query += ` AND up.updated_at >= DATE_TRUNC('month', CURRENT_DATE)`;
        }

        query += ` ORDER BY up.total_points DESC, up.level DESC LIMIT $1`;

        const result = await pool.query(query, [limit]);

        res.json({
            leaderboard: result.rows.map((row, index) => ({
                rank: index + 1,
                ...row,
            })),
        });
    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
};

/**
 * Get available badges
 * GET /api/v1/gamification/badges
 */
export const getAvailableBadges = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await pool.query(
            `SELECT * FROM badges WHERE is_active = true ORDER BY rarity DESC, points DESC`
        );

        res.json({ badges: result.rows });
    } catch (error) {
        console.error('Get badges error:', error);
        res.status(500).json({ error: 'Failed to fetch badges' });
    }
};

/**
 * Get user achievements progress
 * GET /api/v1/users/:userId/achievements
 */
export const getUserAchievements = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;

        const result = await pool.query(
            `SELECT 
        a.*,
        uap.current_value,
        uap.is_completed,
        uap.completed_at
       FROM achievements a
       LEFT JOIN user_achievement_progress uap ON a.id = uap.achievement_id AND uap.user_id = $1
       WHERE a.is_active = true
       ORDER BY a.target_value ASC`,
            [userId]
        );

        res.json({
            achievements: result.rows.map(row => ({
                ...row,
                progress_percentage: row.target_value > 0
                    ? Math.min(100, ((row.current_value || 0) / row.target_value) * 100)
                    : 0,
            })),
        });
    } catch (error) {
        console.error('Get achievements error:', error);
        res.status(500).json({ error: 'Failed to fetch achievements' });
    }
};

/**
 * Award points to user
 * POST /api/v1/users/:userId/points
 */
export const awardPoints = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;
        const { points, reason, entityType, entityId } = req.body;

        if (!points || !reason) {
            res.status(400).json({ error: 'Points and reason are required' });
            return;
        }

        await pool.query(
            'SELECT award_points($1, $2, $3, $4, $5)',
            [userId, points, reason, entityType || null, entityId || null]
        );

        res.json({ message: 'Points awarded successfully' });
    } catch (error) {
        console.error('Award points error:', error);
        res.status(500).json({ error: 'Failed to award points' });
    }
};

/**
 * Award badge to user
 * POST /api/v1/users/:userId/badges
 */
export const awardBadge = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;
        const { badgeId, evidenceType, evidenceId } = req.body;

        if (!badgeId) {
            res.status(400).json({ error: 'Badge ID is required' });
            return;
        }

        const result = await pool.query(
            'SELECT check_and_award_badge($1, $2, $3, $4) as awarded',
            [userId, badgeId, evidenceType || null, evidenceId || null]
        );

        const awarded = result.rows[0].awarded;

        if (awarded) {
            // Get badge details for points
            const badgeResult = await pool.query(
                'SELECT points, name FROM badges WHERE id = $1',
                [badgeId]
            );

            if (badgeResult.rows[0].points > 0) {
                await pool.query(
                    'SELECT award_points($1, $2, $3)',
                    [userId, badgeResult.rows[0].points, `Badge earned: ${badgeResult.rows[0].name}`]
                );
            }

            res.json({ message: 'Badge awarded successfully', awarded: true });
        } else {
            res.json({ message: 'Badge already awarded', awarded: false });
        }
    } catch (error) {
        console.error('Award badge error:', error);
        res.status(500).json({ error: 'Failed to award badge' });
    }
};

/**
 * Update achievement progress
 * PUT /api/v1/users/:userId/achievements/:achievementId
 */
export const updateAchievementProgress = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId, achievementId } = req.params;
        const { value } = req.body;

        // Get achievement details
        const achievementResult = await pool.query(
            'SELECT * FROM achievements WHERE id = $1',
            [achievementId]
        );

        if (achievementResult.rows.length === 0) {
            res.status(404).json({ error: 'Achievement not found' });
            return;
        }

        const achievement = achievementResult.rows[0];
        const isCompleted = value >= achievement.target_value;

        // Update or insert progress
        await pool.query(
            `INSERT INTO user_achievement_progress (user_id, achievement_id, current_value, is_completed, completed_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, achievement_id)
       DO UPDATE SET 
         current_value = $3,
         is_completed = $4,
         completed_at = CASE WHEN $4 = true THEN CURRENT_TIMESTAMP ELSE NULL END,
         updated_at = CURRENT_TIMESTAMP`,
            [userId, achievementId, value, isCompleted, isCompleted ? new Date() : null]
        );

        // Award points if just completed
        if (isCompleted && achievement.points > 0) {
            await pool.query(
                'SELECT award_points($1, $2, $3)',
                [userId, achievement.points, `Achievement completed: ${achievement.name}`]
            );
        }

        // Award badge if associated
        if (isCompleted && achievement.badge_id) {
            await pool.query(
                'SELECT check_and_award_badge($1, $2)',
                [userId, achievement.badge_id]
            );
        }

        res.json({ message: 'Achievement progress updated', completed: isCompleted });
    } catch (error) {
        console.error('Update achievement error:', error);
        res.status(500).json({ error: 'Failed to update achievement' });
    }
};
