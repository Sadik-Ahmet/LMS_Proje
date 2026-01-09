import express from 'express';
import {
    getQuestionBanks,
    createQuestionBank,
    addQuestionToBank,
    getQuestionsInBank
} from '../controllers/question-bank.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Question Banks
router.get('/', authenticateToken, requireRole(['admin', 'instructor']), getQuestionBanks);
router.post('/', authenticateToken, requireRole(['admin', 'instructor']), createQuestionBank);

// Questions within a Bank
router.post('/:bankId/questions', authenticateToken, requireRole(['admin', 'instructor']), addQuestionToBank);
router.get('/:bankId/questions', authenticateToken, requireRole(['admin', 'instructor']), getQuestionsInBank);

export default router;
