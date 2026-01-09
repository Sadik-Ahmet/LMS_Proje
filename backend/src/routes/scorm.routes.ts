import express from 'express';
import {
    getScormPackage,
    initializeScorm,
    saveScormData,
    getScormData,
    terminateScorm,
    getScormProgress,
} from '../controllers/scorm.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// SCORM package
router.get('/scorm/:packageId', authenticateToken, getScormPackage);

// SCORM session
router.post('/scorm/:packageId/initialize', authenticateToken, initializeScorm);
router.put('/scorm/tracking/:trackingId', authenticateToken, saveScormData);
router.get('/scorm/tracking/:trackingId/element/:element', authenticateToken, getScormData);
router.post('/scorm/tracking/:trackingId/terminate', authenticateToken, terminateScorm);

// Progress
router.get('/scorm/:packageId/progress', authenticateToken, getScormProgress);

export default router;
