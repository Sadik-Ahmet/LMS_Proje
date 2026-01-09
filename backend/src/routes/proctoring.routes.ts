import { Router } from 'express';
import multer from 'multer';
import { authenticateToken } from '../middleware/auth.middleware';
import {
    startProctoringSession,
    uploadIdentityPhoto,
    uploadWebcamSnapshot,
    uploadScreenRecording,
    endProctoringSession,
    getProctoringSession,
    getProctoringReport,
    getLiveSessions,
} from '../controllers/proctoring.controller';

const router = Router();

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit for recordings
    },
    fileFilter: (req, file, cb) => {
        const allowedMimes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'video/webm',
            'video/mp4',
        ];

        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only JPEG, PNG, WebM, and MP4 are allowed.'));
        }
    },
});

// All routes require authentication
router.use(authenticateToken);

/**
 * @route   POST /api/v1/proctoring/sessions/start
 * @desc    Start a new proctoring session
 * @access  Private (Student)
 */
router.post('/sessions/start', startProctoringSession);

/**
 * @route   POST /api/v1/proctoring/sessions/:sessionId/identity
 * @desc    Upload identity verification photo
 * @access  Private (Student)
 */
router.post('/sessions/:sessionId/identity', upload.single('photo'), uploadIdentityPhoto);

/**
 * @route   POST /api/v1/proctoring/sessions/:sessionId/snapshot
 * @desc    Upload webcam snapshot
 * @access  Private (Student)
 */
router.post('/sessions/:sessionId/snapshot', upload.single('snapshot'), uploadWebcamSnapshot);

/**
 * @route   POST /api/v1/proctoring/sessions/:sessionId/screen-recording
 * @desc    Upload screen recording chunk
 * @access  Private (Student)
 */
router.post('/sessions/:sessionId/screen-recording', upload.single('recording'), uploadScreenRecording);

/**
 * @route   POST /api/v1/proctoring/sessions/:sessionId/end
 * @desc    End proctoring session
 * @access  Private (Student)
 */
router.post('/sessions/:sessionId/end', endProctoringSession);

/**
 * @route   GET /api/v1/proctoring/sessions/:sessionId
 * @desc    Get proctoring session details with recordings and alerts
 * @access  Private (Student for own sessions, Instructor/Admin for all)
 */
router.get('/sessions/:sessionId', getProctoringSession);

/**
 * @route   GET /api/v1/proctoring/reports/:quizId
 * @desc    Get proctoring report for an exam (all sessions, statistics)
 * @access  Private (Instructor, Admin)
 */
router.get('/reports/:quizId', getProctoringReport);

/**
 * @route   GET /api/v1/proctoring/live/:quizId
 * @desc    Get currently active proctoring sessions for live monitoring
 * @access  Private (Instructor, Admin)
 */
router.get('/live/:quizId', getLiveSessions);

export default router;
