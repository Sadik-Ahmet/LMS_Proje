import { Request, Response } from 'express';
import { pool } from '../config/database';
import { generateCertificatePDF } from '../services/certificate.service';

/**
 * Generate certificate for course completion
 * POST /api/v1/courses/:courseId/certificates
 */
export const generateCertificate = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId;

        // Check if user completed the course
        const enrollmentResult = await pool.query(
            `SELECT e.*, u.first_name, u.last_name, c.title as course_title
       FROM enrollments e
       JOIN users u ON e.user_id = u.id
       JOIN courses c ON e.course_id = c.id
       WHERE e.user_id = $1 AND e.course_id = $2 AND e.progress_percentage >= 100`,
            [userId, courseId]
        );

        if (enrollmentResult.rows.length === 0) {
            res.status(400).json({ error: 'Course not completed' });
            return;
        }

        const enrollment = enrollmentResult.rows[0];

        // Check if certificate already exists
        const existingCert = await pool.query(
            'SELECT id FROM certificates WHERE user_id = $1 AND course_id = $2 AND is_revoked = false',
            [userId, courseId]
        );

        if (existingCert.rows.length > 0) {
            res.status(400).json({ error: 'Certificate already issued' });
            return;
        }

        // Calculate final score (average of all quiz scores)
        const scoreResult = await pool.query(
            `SELECT AVG(score) as avg_score
       FROM quiz_attempts qa
       JOIN quizzes q ON qa.quiz_id = q.id
       WHERE qa.user_id = $1 AND q.course_id = $2 AND qa.submitted_at IS NOT NULL`,
            [userId, courseId]
        );

        const avgScore = scoreResult.rows[0]?.avg_score || null;
        const grade = avgScore ? calculateGrade(avgScore) : null;

        // Create certificate record
        const certResult = await pool.query(
            `INSERT INTO certificates (user_id, course_id, title, completion_date, score, grade, issued_by)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4, $5, $6)
       RETURNING *`,
            [userId, courseId, `Certificate of Completion - ${enrollment.course_title}`, avgScore, grade, userId]
        );

        const certificate = certResult.rows[0];

        // Generate PDF
        const pdfBuffer = await generateCertificatePDF({
            certificateNumber: certificate.certificate_number,
            studentName: `${enrollment.first_name} ${enrollment.last_name}`,
            courseTitle: enrollment.course_title,
            completionDate: new Date(certificate.completion_date).toLocaleDateString(),
            score: avgScore ? Math.round(avgScore) : undefined,
            grade: grade || undefined,
            verificationCode: certificate.verification_code,
        });

        // TODO: Upload PDF to MinIO/S3 and save URL
        // For now, we'll generate on-demand

        res.status(201).json({
            message: 'Certificate generated successfully',
            certificate: {
                id: certificate.id,
                certificateNumber: certificate.certificate_number,
                verificationCode: certificate.verification_code,
                completionDate: certificate.completion_date,
                score: avgScore ? Math.round(avgScore) : null,
                grade,
            },
        });
    } catch (error) {
        console.error('Generate certificate error:', error);
        res.status(500).json({ error: 'Failed to generate certificate' });
    }
};

/**
 * Download certificate PDF
 * GET /api/v1/certificates/:id/download
 */
export const downloadCertificate = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        const result = await pool.query(
            `SELECT c.*, u.first_name, u.last_name, co.title as course_title
       FROM certificates c
       JOIN users u ON c.user_id = u.id
       JOIN courses co ON c.course_id = co.id
       WHERE c.id = $1 AND c.user_id = $2 AND c.is_revoked = false`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Certificate not found' });
            return;
        }

        const cert = result.rows[0];

        // Generate PDF
        const pdfBuffer = await generateCertificatePDF({
            certificateNumber: cert.certificate_number,
            studentName: `${cert.first_name} ${cert.last_name}`,
            courseTitle: cert.course_title,
            completionDate: new Date(cert.completion_date).toLocaleDateString(),
            score: cert.score ? Math.round(cert.score) : undefined,
            grade: cert.grade || undefined,
            verificationCode: cert.verification_code,
        });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=certificate-${cert.certificate_number}.pdf`);
        res.send(pdfBuffer);
    } catch (error) {
        console.error('Download certificate error:', error);
        res.status(500).json({ error: 'Failed to download certificate' });
    }
};

/**
 * Verify certificate
 * GET /api/v1/certificates/verify/:code
 */
export const verifyCertificate = async (req: Request, res: Response): Promise<void> => {
    try {
        const { code } = req.params;

        const result = await pool.query(
            `SELECT c.*, u.first_name, u.last_name, co.title as course_title
       FROM certificates c
       JOIN users u ON c.user_id = u.id
       JOIN courses co ON c.course_id = co.id
       WHERE c.verification_code = $1`,
            [code]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Certificate not found', valid: false });
            return;
        }

        const cert = result.rows[0];

        res.json({
            valid: !cert.is_revoked,
            certificate: {
                certificateNumber: cert.certificate_number,
                studentName: `${cert.first_name} ${cert.last_name}`,
                courseTitle: cert.course_title,
                completionDate: cert.completion_date,
                score: cert.score,
                grade: cert.grade,
                isRevoked: cert.is_revoked,
                revokedReason: cert.revoked_reason,
            },
        });
    } catch (error) {
        console.error('Verify certificate error:', error);
        res.status(500).json({ error: 'Failed to verify certificate' });
    }
};

/**
 * Get user certificates
 * GET /api/v1/certificates
 */
export const getUserCertificates = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;

        const result = await pool.query(
            `SELECT c.*, co.title as course_title
       FROM certificates c
       JOIN courses co ON c.course_id = co.id
       WHERE c.user_id = $1 AND c.is_revoked = false
       ORDER BY c.completion_date DESC`,
            [userId]
        );

        res.json({
            certificates: result.rows,
            total: result.rows.length,
        });
    } catch (error) {
        console.error('Get certificates error:', error);
        res.status(500).json({ error: 'Failed to fetch certificates' });
    }
};

// Helper function to calculate grade
function calculateGrade(score: number): string {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
}
