import express from 'express';
import {
    getCourseReviews,
    createReview,
    updateReview,
    deleteReview,
    voteReview,
    respondToReview,
    getUserReview,
} from '../controllers/review.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Course reviews (public read, auth write)
router.get('/courses/:courseId/reviews', getCourseReviews);
router.get('/courses/:courseId/my-review', authenticateToken, getUserReview);
router.post('/courses/:courseId/reviews', authenticateToken, createReview);

// Review management
router.put('/reviews/:reviewId', authenticateToken, updateReview);
router.delete('/reviews/:reviewId', authenticateToken, deleteReview);

// Review interactions
router.post('/reviews/:reviewId/vote', authenticateToken, voteReview);
router.post(
    '/reviews/:reviewId/respond',
    authenticateToken,
    requireRole(['instructor', 'admin', 'super_admin']),
    respondToReview
);

export default router;
