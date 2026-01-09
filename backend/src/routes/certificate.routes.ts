import express from 'express';
import {
    generateCertificate,
    downloadCertificate,
    verifyCertificate,
    getUserCertificates,
} from '../controllers/certificate.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// Generate certificate for completed course
router.post(
    '/courses/:courseId/certificates',
    authenticateToken,
    generateCertificate
);

// Download certificate PDF
router.get(
    '/certificates/:id/download',
    authenticateToken,
    downloadCertificate
);

// Verify certificate (public)
router.get('/certificates/verify/:code', verifyCertificate);

// Get user certificates
router.get('/certificates', authenticateToken, getUserCertificates);

export default router;
