import express from 'express';
import {
    getCourseForumCategories,
    getCategoryTopics,
    createTopic,
    getTopicDetails,
    createReply,
    toggleReplyLike,
    markAsSolution,
} from '../controllers/forum.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// Categories
router.get('/courses/:courseId/forum/categories', getCourseForumCategories);

// Topics
router.get('/forum/categories/:categoryId/topics', getCategoryTopics);
router.post('/forum/categories/:categoryId/topics', authenticateToken, createTopic);
router.get('/forum/topics/:topicId', getTopicDetails);

// Replies
router.post('/forum/topics/:topicId/replies', authenticateToken, createReply);
router.post('/forum/replies/:replyId/like', authenticateToken, toggleReplyLike);
router.put('/forum/replies/:replyId/mark-solution', authenticateToken, markAsSolution);

export default router;
