import express from 'express';
import {
    getIntegrationSettings,
    updateIntegrationSettings,
    createVirtualClassroom
} from '../controllers/integration.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// Settings
router.get('/settings', authenticateToken, requireRole(['admin']), getIntegrationSettings);
router.post('/settings', authenticateToken, requireRole(['admin']), updateIntegrationSettings);

// Meetings
router.post('/meetings', authenticateToken, requireRole(['admin', 'instructor']), createVirtualClassroom);

export default router;
