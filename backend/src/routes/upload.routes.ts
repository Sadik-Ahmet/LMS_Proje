import express from 'express';
import multer from 'multer';
import {
    uploadCourseImage,
    uploadProfileImage,
    uploadCourseContent,
    uploadProctoringEvidence,
    deleteUploadedFile,
} from '../controllers/upload.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';
import { requireSeb } from '../middleware/seb.middleware';
import { uploadLimiter } from '../middleware/ratelimit.middleware';

const router = express.Router();

// Multer configuration - memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800'), // 50MB default
    },
    fileFilter: (req, file, cb) => {
        // Image files for course/profile images
        const imageTypes = /jpeg|jpg|png|gif|webp/;
        const isImage = imageTypes.test(file.mimetype);

        // Content files (video, pdf, etc.)
        const contentTypes = /video|pdf|zip|rar|ppt|pptx|doc|docx/;
        const isContent = contentTypes.test(file.mimetype);

        if (isImage || isContent) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    },
});

// Upload routes (protected)
router.post(
    '/upload/course-image',
    authenticateToken,
    requireRole(['admin', 'instructor']),
    uploadLimiter,
    upload.single('file'),
    uploadCourseImage
);

router.post(
    '/upload/profile-image',
    authenticateToken,
    uploadLimiter,
    upload.single('file'),
    uploadProfileImage
);

router.post(
    '/upload/course-content',
    authenticateToken,
    requireRole(['admin', 'instructor']),
    uploadLimiter,
    upload.single('file'),
    uploadCourseContent
);

// Proctoring Upload (SEB Required)
router.post(
    '/upload/proctoring',
    authenticateToken,
    requireSeb, // Ensure request comes from SEB
    uploadLimiter,
    upload.single('file'),
    uploadProctoringEvidence
);

// Delete file (admin/instructor only)
router.delete(
    '/upload/:bucket/:fileName',
    authenticateToken,
    requireRole(['admin', 'instructor']),
    deleteUploadedFile
);

export default router;
