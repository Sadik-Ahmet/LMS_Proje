import express from 'express';
import {
    createModule,
    updateModule,
    deleteModule,
    reorderModules,
    createLesson,
    updateLesson,
    deleteLesson,
    reorderLessons,
    getCourseModules
} from '../controllers/module.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Modules
router.post('/courses/:courseId/modules', authenticateToken, requireRole(['admin', 'instructor']), createModule);
router.put('/modules/:id', authenticateToken, requireRole(['admin', 'instructor']), updateModule);
router.delete('/modules/:id', authenticateToken, requireRole(['admin', 'instructor']), deleteModule);
router.put('/courses/:courseId/modules/reorder', authenticateToken, requireRole(['admin', 'instructor']), reorderModules);
router.get('/courses/:courseId/modules', authenticateToken, requireRole(['admin', 'instructor']), getCourseModules);

// Lessons
router.post('/modules/:moduleId/lessons', authenticateToken, requireRole(['admin', 'instructor']), createLesson);
router.put('/lessons/:id', authenticateToken, requireRole(['admin', 'instructor']), updateLesson);
router.delete('/lessons/:id', authenticateToken, requireRole(['admin', 'instructor']), deleteLesson);
router.put('/modules/:moduleId/lessons/reorder', authenticateToken, requireRole(['admin', 'instructor']), reorderLessons);

export default router;
