import express from 'express';
import {
    getDashboardSummary,
    addCourseBookmark,
    removeCourseBookmark,
    getUserBookmarks,
    createLearningGoal,
    getUserGoals,
    updateGoal,
    logStudySession,
    getStudyStats,
} from '../controllers/dashboard.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// Dashboard
router.get('/dashboard', authenticateToken, getDashboardSummary);

// Bookmarks
router.post('/bookmarks/courses/:courseId', authenticateToken, addCourseBookmark);
router.delete('/bookmarks/courses/:courseId', authenticateToken, removeCourseBookmark);
router.get('/bookmarks/courses', authenticateToken, getUserBookmarks);

// Learning goals
router.post('/goals', authenticateToken, createLearningGoal);
router.get('/goals', authenticateToken, getUserGoals);
router.put('/goals/:goalId', authenticateToken, updateGoal);

// Study tracking
router.post('/study-sessions', authenticateToken, logStudySession);
router.get('/study-sessions/stats', authenticateToken, getStudyStats);

export default router;
