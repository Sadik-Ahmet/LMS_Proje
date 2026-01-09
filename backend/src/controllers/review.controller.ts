import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get course reviews
 * GET /api/v1/courses/:courseId/reviews
 */
export const getCourseReviews = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const { sortBy = 'recent', limit = 20, page = 1 } = req.query;

        let orderClause = 'cr.created_at DESC';
        if (sortBy === 'helpful') {
            orderClause = 'cr.helpful_count DESC, cr.created_at DESC';
        } else if (sortBy === 'rating_high') {
            orderClause = 'cr.rating DESC, cr.created_at DESC';
        } else if (sortBy === 'rating_low') {
            orderClause = 'cr.rating ASC, cr.created_at DESC';
        }

        const offset = (Number(page) - 1) * Number(limit);

        const result = await pool.query(
            `SELECT 
        cr.*,
        u.first_name || ' ' || u.last_name as reviewer_name,
        u.profile_image_url as reviewer_image,
        resp_user.first_name || ' ' || resp_user.last_name as responder_name
       FROM course_reviews cr
       JOIN users u ON cr.user_id = u.id
       LEFT JOIN users resp_user ON cr.responded_by = resp_user.id
       WHERE cr.course_id = $1 AND cr.is_approved = true
       ORDER BY ${orderClause}
       LIMIT $2 OFFSET $3`,
            [courseId, limit, offset]
        );

        // Get rating statistics
        const statsResult = await pool.query(
            `SELECT 
        AVG(rating)::DECIMAL(3,2) as average_rating,
        COUNT(*) as total_reviews,
        COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
        COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
        COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
        COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
        COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
       FROM course_reviews
       WHERE course_id = $1 AND is_approved = true`,
            [courseId]
        );

        res.json({
            reviews: result.rows,
            stats: statsResult.rows[0],
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: parseInt(statsResult.rows[0].total_reviews),
            },
        });
    } catch (error) {
        console.error('Get course reviews error:', error);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
};

/**
 * Create review
 * POST /api/v1/courses/:courseId/reviews
 */
export const createReview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId;
        const { rating, title, comment, pros, cons } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            res.status(400).json({ error: 'Rating must be between 1 and 5' });
            return;
        }

        // Check if user is enrolled
        const enrollmentCheck = await pool.query(
            'SELECT 1 FROM enrollments WHERE user_id = $1 AND course_id = $2',
            [userId, courseId]
        );

        if (enrollmentCheck.rows.length === 0) {
            res.status(403).json({ error: 'You must be enrolled to review this course' });
            return;
        }

        // Check if already reviewed
        const existingReview = await pool.query(
            'SELECT id FROM course_reviews WHERE user_id = $1 AND course_id = $2',
            [userId, courseId]
        );

        if (existingReview.rows.length > 0) {
            res.status(409).json({ error: 'You have already reviewed this course' });
            return;
        }

        const result = await pool.query(
            `INSERT INTO course_reviews (course_id, user_id, rating, title, comment, pros, cons)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
            [courseId, userId, rating, title || null, comment || null, pros || null, cons || null]
        );

        res.status(201).json({
            message: 'Review created successfully',
            review: result.rows[0],
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ error: 'Failed to create review' });
    }
};

/**
 * Update review
 * PUT /api/v1/reviews/:reviewId
 */
export const updateReview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { reviewId } = req.params;
        const userId = req.user?.userId;
        const { rating, title, comment, pros, cons } = req.body;

        const result = await pool.query(
            `UPDATE course_reviews
       SET rating = COALESCE($1, rating),
           title = COALESCE($2, title),
           comment = COALESCE($3, comment),
           pros = COALESCE($4, pros),
           cons = COALESCE($5, cons),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
            [rating, title, comment, pros, cons, reviewId, userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Review not found or unauthorized' });
            return;
        }

        res.json({
            message: 'Review updated successfully',
            review: result.rows[0],
        });
    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({ error: 'Failed to update review' });
    }
};

/**
 * Delete review
 * DELETE /api/v1/reviews/:reviewId
 */
export const deleteReview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { reviewId } = req.params;
        const userId = req.user?.userId;

        await pool.query(
            'DELETE FROM course_reviews WHERE id = $1 AND user_id = $2',
            [reviewId, userId]
        );

        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({ error: 'Failed to delete review' });
    }
};

/**
 * Vote on review (helpful/not helpful)
 * POST /api/v1/reviews/:reviewId/vote
 */
export const voteReview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { reviewId } = req.params;
        const userId = req.user?.userId;
        const { isHelpful } = req.body;

        if (typeof isHelpful !== 'boolean') {
            res.status(400).json({ error: 'isHelpful must be true or false' });
            return;
        }

        // Insert or update vote
        await pool.query(
            `INSERT INTO review_votes (review_id, user_id, is_helpful)
       VALUES ($1, $2, $3)
       ON CONFLICT (review_id, user_id)
       DO UPDATE SET is_helpful = $3`,
            [reviewId, userId, isHelpful]
        );

        res.json({ message: 'Vote recorded successfully' });
    } catch (error) {
        console.error('Vote review error:', error);
        res.status(500).json({ error: 'Failed to vote on review' });
    }
};

/**
 * Respond to review (Instructor/Admin)
 * POST /api/v1/reviews/:reviewId/respond
 */
export const respondToReview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { reviewId } = req.params;
        const userId = req.user?.userId;
        const { response } = req.body;

        if (!response) {
            res.status(400).json({ error: 'Response text is required' });
            return;
        }

        await pool.query(
            `UPDATE course_reviews
       SET response = $1, responded_by = $2, responded_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
            [response, userId, reviewId]
        );

        res.json({ message: 'Response added successfully' });
    } catch (error) {
        console.error('Respond to review error:', error);
        res.status(500).json({ error: 'Failed to respond to review' });
    }
};

/**
 * Get user's review for a course
 * GET /api/v1/courses/:courseId/my-review
 */
export const getUserReview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId;

        const result = await pool.query(
            'SELECT * FROM course_reviews WHERE course_id = $1 AND user_id = $2',
            [courseId, userId]
        );

        if (result.rows.length === 0) {
            res.json({ review: null });
            return;
        }

        res.json({ review: result.rows[0] });
    } catch (error) {
        console.error('Get user review error:', error);
        res.status(500).json({ error: 'Failed to fetch review' });
    }
};
