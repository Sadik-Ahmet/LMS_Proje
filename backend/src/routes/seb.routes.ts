import express from 'express';
import { generateSebConfig } from '../controllers/seb.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// Public download (or protected, depending on flow. Usually student needs to log in to download)
// Let's protect it so only authenticated users can get the config
router.get('/config/:examId', authenticateToken, generateSebConfig);

export default router;
