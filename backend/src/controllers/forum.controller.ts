import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get forum categories for a course
 * GET /api/v1/courses/:courseId/forum/categories
 */
export const getCourseForumCategories = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;

        const result = await pool.query(
            `SELECT fc.*, 
        (SELECT COUNT(*) FROM forum_topics ft WHERE ft.category_id = fc.id AND ft.deleted_at IS NULL) as topic_count
       FROM forum_categories fc
       WHERE fc.course_id = $1
       ORDER BY fc.order_index, fc.created_at`,
            [courseId]
        );

        res.json({ categories: result.rows });
    } catch (error) {
        console.error('Get forum categories error:', error);
        res.status(500).json({ error: 'Failed to fetch forum categories' });
    }
};

/**
 * Get topics in a category
 * GET /api/v1/forum/categories/:categoryId/topics
 */
export const getCategoryTopics = async (req: Request, res: Response): Promise<void> => {
    try {
        const { categoryId } = req.params;
        const { page = 1, limit = 20 } = req.query;
        const offset = (Number(page) - 1) * Number(limit);

        const result = await pool.query(
            `SELECT ft.*,
        u.first_name || ' ' || u.last_name as author_name,
        u.profile_image_url as author_image,
        lr.content as last_reply_preview,
        lu.first_name || ' ' || lu.last_name as last_reply_author
       FROM forum_topics ft
       JOIN users u ON ft.author_id = u.id
       LEFT JOIN forum_replies lr ON ft.last_reply_id = lr.id
       LEFT JOIN users lu ON lr.author_id = lu.id
       WHERE ft.category_id = $1 AND ft.deleted_at IS NULL
       ORDER BY ft.is_pinned DESC, ft.last_reply_at DESC NULLS LAST, ft.created_at DESC
       LIMIT $2 OFFSET $3`,
            [categoryId, limit, offset]
        );

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM forum_topics WHERE category_id = $1 AND deleted_at IS NULL',
            [categoryId]
        );

        res.json({
            topics: result.rows,
            total: parseInt(countResult.rows[0].count),
            page: Number(page),
            limit: Number(limit),
        });
    } catch (error) {
        console.error('Get category topics error:', error);
        res.status(500).json({ error: 'Failed to fetch topics' });
    }
};

/**
 * Create a new topic
 * POST /api/v1/forum/categories/:categoryId/topics
 */
export const createTopic = async (req: Request, res: Response): Promise<void> => {
    try {
        const { categoryId } = req.params;
        const { title, content } = req.body;
        const userId = req.user?.userId;

        if (!title || !content) {
            res.status(400).json({ error: 'Title and content are required' });
            return;
        }

        const result = await pool.query(
            `INSERT INTO forum_topics (category_id, author_id, title, content)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
            [categoryId, userId, title, content]
        );

        // Auto-subscribe author to topic
        await pool.query(
            'INSERT INTO forum_topic_subscriptions (topic_id, user_id) VALUES ($1, $2)',
            [result.rows[0].id, userId]
        );

        res.status(201).json({
            message: 'Topic created successfully',
            topic: result.rows[0],
        });
    } catch (error) {
        console.error('Create topic error:', error);
        res.status(500).json({ error: 'Failed to create topic' });
    }
};

/**
 * Get topic details with replies
 * GET /api/v1/forum/topics/:topicId
 */
export const getTopicDetails = async (req: Request, res: Response): Promise<void> => {
    try {
        const { topicId } = req.params;

        // Increment view count
        await pool.query(
            'UPDATE forum_topics SET view_count = view_count + 1 WHERE id = $1',
            [topicId]
        );

        // Get topic
        const topicResult = await pool.query(
            `SELECT ft.*,
        u.first_name || ' ' || u.last_name as author_name,
        u.profile_image_url as author_image,
        r.name as author_role
       FROM forum_topics ft
       JOIN users u ON ft.author_id = u.id
       JOIN roles r ON u.role_id = r.id
       WHERE ft.id = $1 AND ft.deleted_at IS NULL`,
            [topicId]
        );

        if (topicResult.rows.length === 0) {
            res.status(404).json({ error: 'Topic not found' });
            return;
        }

        // Get replies
        const repliesResult = await pool.query(
            `SELECT fr.*,
        u.first_name || ' ' || u.last_name as author_name,
        u.profile_image_url as author_image,
        r.name as author_role
       FROM forum_replies fr
       JOIN users u ON fr.author_id = u.id
       JOIN roles r ON u.role_id = r.id
       WHERE fr.topic_id = $1 AND fr.deleted_at IS NULL
       ORDER BY fr.is_solution DESC, fr.created_at ASC`,
            [topicId]
        );

        res.json({
            topic: topicResult.rows[0],
            replies: repliesResult.rows,
        });
    } catch (error) {
        console.error('Get topic details error:', error);
        res.status(500).json({ error: 'Failed to fetch topic details' });
    }
};

/**
 * Create a reply
 * POST /api/v1/forum/topics/:topicId/replies
 */
export const createReply = async (req: Request, res: Response): Promise<void> => {
    try {
        const { topicId } = req.params;
        const { content, parentReplyId } = req.body;
        const userId = req.user?.userId;

        if (!content) {
            res.status(400).json({ error: 'Content is required' });
            return;
        }

        const result = await pool.query(
            `INSERT INTO forum_replies (topic_id, author_id, content, parent_reply_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
            [topicId, userId, content, parentReplyId || null]
        );

        res.status(201).json({
            message: 'Reply posted successfully',
            reply: result.rows[0],
        });
    } catch (error) {
        console.error('Create reply error:', error);
        res.status(500).json({ error: 'Failed to create reply' });
    }
};

/**
 * Like/Unlike a reply
 * POST /api/v1/forum/replies/:replyId/like
 */
export const toggleReplyLike = async (req: Request, res: Response): Promise<void> => {
    try {
        const { replyId } = req.params;
        const userId = req.user?.userId;

        // Check if already liked
        const existingLike = await pool.query(
            'SELECT id FROM forum_reply_likes WHERE reply_id = $1 AND user_id = $2',
            [replyId, userId]
        );

        if (existingLike.rows.length > 0) {
            // Unlike
            await pool.query(
                'DELETE FROM forum_reply_likes WHERE reply_id = $1 AND user_id = $2',
                [replyId, userId]
            );
            res.json({ message: 'Reply unliked', liked: false });
        } else {
            // Like
            await pool.query(
                'INSERT INTO forum_reply_likes (reply_id, user_id) VALUES ($1, $2)',
                [replyId, userId]
            );
            res.json({ message: 'Reply liked', liked: true });
        }
    } catch (error) {
        console.error('Toggle reply like error:', error);
        res.status(500).json({ error: 'Failed to toggle like' });
    }
};

/**
 * Mark reply as solution
 * PUT /api/v1/forum/replies/:replyId/mark-solution
 */
export const markAsSolution = async (req: Request, res: Response): Promise<void> => {
    try {
        const { replyId } = req.params;
        const userId = req.user?.userId;

        // Check if user is topic author or instructor
        const checkResult = await pool.query(
            `SELECT ft.author_id, ft.id as topic_id
       FROM forum_replies fr
       JOIN forum_topics ft ON fr.topic_id = ft.id
       WHERE fr.id = $1`,
            [replyId]
        );

        if (checkResult.rows.length === 0) {
            res.status(404).json({ error: 'Reply not found' });
            return;
        }

        const topicAuthor = checkResult.rows[0].author_id;
        const topicId = checkResult.rows[0].topic_id;

        // Only topic author or instructor can mark solution
        // (Simplified - should check instructor role)
        if (topicAuthor !== userId) {
            res.status(403).json({ error: 'Only topic author can mark solution' });
            return;
        }

        // Unmark previous solution
        await pool.query(
            'UPDATE forum_replies SET is_solution = false WHERE topic_id = $1',
            [topicId]
        );

        // Mark new solution
        await pool.query(
            'UPDATE forum_replies SET is_solution = true WHERE id = $1',
            [replyId]
        );

        // Mark topic as solved
        await pool.query(
            'UPDATE forum_topics SET is_solved = true WHERE id = $1',
            [topicId]
        );

        res.json({ message: 'Reply marked as solution' });
    } catch (error) {
        console.error('Mark solution error:', error);
        res.status(500).json({ error: 'Failed to mark solution' });
    }
};
