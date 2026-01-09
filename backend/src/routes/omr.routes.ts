import { Router } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/auth.middleware';
import {
    uploadScanImage,
    processOMRData,
    submitOMRToQuiz,
    getOMRTemplates,
    getUserScans,
    getScanById,
    deleteScan,
    verifyWithAnswerKey,
    getAnswerKeys,
    analyzeOMR
} from '../controllers/omr.controller';

const router = Router();

// Configure multer for file upload (max 10MB)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
    },
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.mimetype.startsWith('image/')) {
            cb(new Error('Only image files are allowed'));
            return;
        }
        cb(null, true);
    },
});

// All routes require authentication
router.use(authenticateToken);

// Upload scanned image
router.post('/upload', upload.single('image'), uploadScanImage);

// Analyze OMR image
router.post('/analyze', upload.single('image'), analyzeOMR);

// Process OMR data (save detected answers)
router.post('/process', processOMRData);

// Submit OMR scan to quiz
router.post('/submit', submitOMRToQuiz);

// Verify scanned answers against answer key
router.post('/verify', verifyWithAnswerKey);

// Get OMR templates
router.get('/templates', getOMRTemplates);

// Get available answer keys
router.get('/answer-keys', getAnswerKeys);

// Get user's scans (paginated)
router.get('/scans', getUserScans);

// Get single scan by ID
router.get('/scans/:id', getScanById);

// Delete scan
router.delete('/scans/:id', deleteScan);

export default router;

