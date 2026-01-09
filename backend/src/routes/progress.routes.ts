import { Router } from 'express';
import { authenticateToken as authenticate } from '../middleware/auth.middleware';
import {
    saveProgress,
    getProgress,
    getCourseProgress,
    getModuleProgress,
    getProgressSummary,
    deleteProgress,
} from '../controllers/progress.controller';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Save/update progress
router.post('/', saveProgress);

// Get specific content progress
router.get('/:contentType/:contentId', getProgress);

// Get course progress
router.get('/course/:courseId', getCourseProgress);

// Get module progress
router.get('/module/:moduleId', getModuleProgress);

// Get user's progress summary
router.get('/summary', getProgressSummary);

// Delete progress
router.delete('/:contentType/:contentId', deleteProgress);

export default router;
