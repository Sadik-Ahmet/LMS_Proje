import express from 'express';
import {
    getRubrics,
    createRubric,
    gradeSubmission
} from '../controllers/rubric.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Rubric Management
router.get('/', authenticateToken, requireRole(['admin', 'instructor']), getRubrics);
router.post('/', authenticateToken, requireRole(['admin', 'instructor']), createRubric);

// Grading
router.post('/:id/grade', authenticateToken, requireRole(['admin', 'instructor']), gradeSubmission);

export default router;
