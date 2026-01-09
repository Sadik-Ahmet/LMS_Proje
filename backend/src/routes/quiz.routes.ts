import express from 'express';
import {
    getCourseQuizzes,
    createQuiz,
    getQuizDetails,
    startQuizAttempt,
    submitQuizAttempt,
    submitOcrScan,
    getAllExams,
    createExam
} from '../controllers/quiz.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Generic Exams (Desktop App Support)
router.get('/exams', authenticateToken, getAllExams);
router.post('/exams', authenticateToken, requireRole(['admin', 'instructor']), createExam);

// OCR Submission
router.post('/ocr/submit', authenticateToken, submitOcrScan);

// Course quizzes
router.get('/courses/:courseId/quizzes', authenticateToken, getCourseQuizzes);
router.post('/courses/:courseId/quizzes', authenticateToken, requireRole(['admin', 'instructor']), createQuiz);

// Quiz details
router.get('/quizzes/:quizId', authenticateToken, getQuizDetails);

import { requireSeb } from '../middleware/seb.middleware';

// Quiz attempts
router.post('/quizzes/:quizId/start', authenticateToken, requireSeb, startQuizAttempt);
router.post('/attempts/:attemptId/submit', authenticateToken, requireSeb, submitQuizAttempt);

export default router;
