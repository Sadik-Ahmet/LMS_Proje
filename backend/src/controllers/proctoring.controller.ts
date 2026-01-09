import { Request, Response } from 'express';
import pool from '../config/database';
import { uploadFile, BUCKETS } from '../config/minio';
import faceRecognitionService from '../services/face-recognition.service';
import { randomUUID } from 'crypto';
import path from 'path';

/**
 * Start a proctoring session
 * POST /api/v1/proctoring/sessions/start
 */
export const startProctoringSession = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { quizId } = req.body;

        if (!quizId) {
            return res.status(400).json({ error: 'quizId is required' });
        }

        // Check if proctoring is enabled for this quiz
        const settingsResult = await pool.query(
            'SELECT * FROM proctoring_settings WHERE quiz_id = $1',
            [quizId]
        );

        if (settingsResult.rows.length === 0 || !settingsResult.rows[0].enabled) {
            return res.status(400).json({ error: 'Proctoring is not enabled for this quiz' });
        }

        const settings = settingsResult.rows[0];

        // Check if user is enrolled in the course
        const enrollmentCheck = await pool.query(
            `SELECT e.id FROM enrollments e
             JOIN quizzes q ON q.course_id = e.course_id
             WHERE q.id = $1 AND e.user_id = $2`,
            [quizId, userId]
        );

        if (enrollmentCheck.rows.length === 0) {
            return res.status(403).json({ error: 'Not enrolled in this course' });
        }

        // Check for existing active session
        const existingSession = await pool.query(
            `SELECT id FROM proctoring_sessions 
             WHERE quiz_id = $1 AND user_id = $2 AND status = 'active'`,
            [quizId, userId]
        );

        if (existingSession.rows.length > 0) {
            return res.status(400).json({
                error: 'Active proctoring session already exists',
                sessionId: existingSession.rows[0].id
            });
        }

        // Create new session
        const sessionResult = await pool.query(
            `INSERT INTO proctoring_sessions 
             (quiz_id, user_id, status, metadata)
             VALUES ($1, $2, 'active', $3)
             RETURNING *`,
            [quizId, userId, JSON.stringify({ settings })]
        );

        res.status(201).json({
            message: 'Proctoring session started',
            session: sessionResult.rows[0],
            settings,
        });
    } catch (error) {
        console.error('Start proctoring session error:', error);
        res.status(500).json({ error: 'Failed to start proctoring session' });
    }
};

/**
 * Upload identity verification photo
 * POST /api/v1/proctoring/sessions/:sessionId/identity
 */
export const uploadIdentityPhoto = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { sessionId } = req.params;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'Photo file is required' });
        }

        // Verify session belongs to user
        const sessionResult = await pool.query(
            'SELECT * FROM proctoring_sessions WHERE id = $1 AND user_id = $2',
            [sessionId, userId]
        );

        if (sessionResult.rows.length === 0) {
            return res.status(404).json({ error: 'Session not found' });
        }

        // Validate face in image
        const validation = await faceRecognitionService.validateFaceImage(file.buffer);

        if (!validation.isValid) {
            return res.status(400).json({
                error: 'Invalid identity photo',
                reason: validation.reason
            });
        }

        // Preprocess and upload image
        const processedImage = await faceRecognitionService.preprocessImage(file.buffer);
        const fileName = `identity_${sessionId}_${Date.now()}.jpg`;
        const imageUrl = await uploadFile(
            BUCKETS.PROCTORING,
            fileName,
            processedImage,
            'image/jpeg'
        );

        // Update session with identity photo
        await pool.query(
            `UPDATE proctoring_sessions 
             SET identity_photo_url = $1, identity_verified = true, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [imageUrl, sessionId]
        );

        res.json({
            message: 'Identity photo uploaded and verified',
            photoUrl: imageUrl,
        });
    } catch (error) {
        console.error('Upload identity photo error:', error);
        res.status(500).json({ error: 'Failed to upload identity photo' });
    }
};

/**
 * Upload webcam snapshot
 * POST /api/v1/proctoring/sessions/:sessionId/snapshot
 */
export const uploadWebcamSnapshot = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { sessionId } = req.params;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'Snapshot file is required' });
        }

        // Verify session
        const sessionResult = await pool.query(
            'SELECT * FROM proctoring_sessions WHERE id = $1 AND user_id = $2 AND status = $3',
            [sessionId, userId, 'active']
        );

        if (sessionResult.rows.length === 0) {
            return res.status(404).json({ error: 'Active session not found' });
        }

        const session = sessionResult.rows[0];

        // Upload snapshot
        const fileName = `snapshot_${sessionId}_${Date.now()}.jpg`;
        const snapshotUrl = await uploadFile(
            BUCKETS.PROCTORING,
            fileName,
            file.buffer,
            file.mimetype
        );

        // Detect faces
        const faceDetection = await faceRecognitionService.detectFaces(file.buffer);

        // Check for anomalies
        const alerts = [];

        if (faceDetection.faceCount === 0) {
            alerts.push({
                type: 'no_face',
                severity: 'high',
                details: { message: 'No face detected in snapshot' },
            });
        } else if (faceDetection.faceCount > 1) {
            alerts.push({
                type: 'multiple_faces',
                severity: 'critical',
                details: {
                    message: 'Multiple faces detected',
                    faceCount: faceDetection.faceCount
                },
            });
        }

        // Verify face matches identity photo
        if (session.identity_photo_url && faceDetection.faceCount === 1) {
            // In production, download identity photo and compare
            // For now, skip actual comparison in this snapshot
            // This would be done periodically, not on every snapshot
        }

        // Create recording entry
        await pool.query(
            `INSERT INTO proctoring_recordings 
             (session_id, recording_type, file_url, metadata)
             VALUES ($1, 'snapshot', $2, $3)`,
            [sessionId, snapshotUrl, JSON.stringify({ faceCount: faceDetection.faceCount })]
        );

        // Create alerts if any
        for (const alert of alerts) {
            await pool.query(
                `INSERT INTO proctoring_alerts 
                 (session_id, alert_type, severity, snapshot_url, details)
                 VALUES ($1, $2, $3, $4, $5)`,
                [sessionId, alert.type, alert.severity, snapshotUrl, JSON.stringify(alert.details)]
            );

            // Increment alert count
            await pool.query(
                'UPDATE proctoring_sessions SET total_alerts = total_alerts + 1 WHERE id = $1',
                [sessionId]
            );
        }

        res.json({
            message: 'Snapshot uploaded',
            snapshotUrl,
            faceCount: faceDetection.faceCount,
            alerts: alerts.length > 0 ? alerts : null,
        });
    } catch (error) {
        console.error('Upload snapshot error:', error);
        res.status(500).json({ error: 'Failed to upload snapshot' });
    }
};

/**
 * Upload screen recording chunk
 * POST /api/v1/proctoring/sessions/:sessionId/screen-recording
 */
export const uploadScreenRecording = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { sessionId } = req.params;
        const { durationSeconds } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'Recording file is required' });
        }

        // Verify session
        const sessionCheck = await pool.query(
            'SELECT id FROM proctoring_sessions WHERE id = $1 AND user_id = $2 AND status = $3',
            [sessionId, userId, 'active']
        );

        if (sessionCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Active session not found' });
        }

        // Upload recording
        const fileName = `screen_${sessionId}_${Date.now()}${path.extname(file.originalname)}`;
        const recordingUrl = await uploadFile(
            BUCKETS.PROCTORING,
            fileName,
            file.buffer,
            file.mimetype
        );

        // Create recording entry
        await pool.query(
            `INSERT INTO proctoring_recordings 
             (session_id, recording_type, file_url, duration_seconds, file_size_bytes)
             VALUES ($1, 'screen', $2, $3, $4)`,
            [sessionId, recordingUrl, durationSeconds || null, file.size]
        );

        res.json({
            message: 'Screen recording uploaded',
            recordingUrl,
        });
    } catch (error) {
        console.error('Upload screen recording error:', error);
        res.status(500).json({ error: 'Failed to upload screen recording' });
    }
};

/**
 * End proctoring session
 * POST /api/v1/proctoring/sessions/:sessionId/end
 */
export const endProctoringSession = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { sessionId } = req.params;

        const result = await pool.query(
            `UPDATE proctoring_sessions 
             SET status = 'completed', ended_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
             WHERE id = $1 AND user_id = $2 AND status = 'active'
             RETURNING *`,
            [sessionId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Active session not found' });
        }

        res.json({
            message: 'Proctoring session ended',
            session: result.rows[0],
        });
    } catch (error) {
        console.error('End proctoring session error:', error);
        res.status(500).json({ error: 'Failed to end proctoring session' });
    }
};

/**
 * Get proctoring session details
 * GET /api/v1/proctoring/sessions/:sessionId
 */
export const getProctoringSession = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const userRole = (req.user as any)?.role;
        const { sessionId } = req.params;

        // Students can only view their own sessions
        // Instructors/admins can view any session
        let query = 'SELECT * FROM proctoring_sessions WHERE id = $1';
        const params: any[] = [sessionId];

        if (userRole === 'student') {
            query += ' AND user_id = $2';
            params.push(userId);
        }

        const sessionResult = await pool.query(query, params);

        if (sessionResult.rows.length === 0) {
            return res.status(404).json({ error: 'Session not found' });
        }

        // Get recordings
        const recordingsResult = await pool.query(
            'SELECT * FROM proctoring_recordings WHERE session_id = $1 ORDER BY uploaded_at',
            [sessionId]
        );

        // Get alerts
        const alertsResult = await pool.query(
            'SELECT * FROM proctoring_alerts WHERE session_id = $1 ORDER BY timestamp DESC',
            [sessionId]
        );

        res.json({
            session: sessionResult.rows[0],
            recordings: recordingsResult.rows,
            alerts: alertsResult.rows,
        });
    } catch (error) {
        console.error('Get proctoring session error:', error);
        res.status(500).json({ error: 'Failed to get session' });
    }
};

/**
 * Get proctoring report for an exam
 * GET /api/v1/proctoring/reports/:quizId
 */
export const getProctoringReport = async (req: Request, res: Response) => {
    try {
        const { quizId } = req.params;
        const userRole = (req.user as any)?.role;

        // Only instructors and admins can view reports
        if (!['instructor', 'admin', 'super_admin'].includes(userRole)) {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Get all sessions for this quiz
        const sessionsResult = await pool.query(
            `SELECT 
                ps.*,
                u.full_name as student_name,
                u.email as student_email,
                COUNT(DISTINCT pr.id) as recording_count,
                COUNT(DISTINCT pa.id) as alert_count
             FROM proctoring_sessions ps
             JOIN users u ON u.id = ps.user_id
             LEFT JOIN proctoring_recordings pr ON pr.session_id = ps.id
             LEFT JOIN proctoring_alerts pa ON pa.session_id = ps.id
             WHERE ps.quiz_id = $1
             GROUP BY ps.id, u.full_name, u.email
             ORDER BY ps.started_at DESC`,
            [quizId]
        );

        // Get summary statistics
        const statsResult = await pool.query(
            `SELECT 
                COUNT(DISTINCT ps.id) as total_sessions,
                COUNT(DISTINCT CASE WHEN ps.identity_verified THEN ps.id END) as verified_sessions,
                SUM(ps.total_alerts) as total_alerts,
                AVG(ps.total_alerts) as avg_alerts_per_session
             FROM proctoring_sessions ps
             WHERE ps.quiz_id = $1`,
            [quizId]
        );

        res.json({
            sessions: sessionsResult.rows,
            statistics: statsResult.rows[0],
        });
    } catch (error) {
        console.error('Get proctoring report error:', error);
        res.status(500).json({ error: 'Failed to get report' });
    }
};

/**
 * Get live proctoring sessions (for instructor dashboard)
 * GET /api/v1/proctoring/live/:quizId
 */
export const getLiveSessions = async (req: Request, res: Response) => {
    try {
        const { quizId } = req.params;
        const userRole = (req.user as any)?.role;

        if (!['instructor', 'admin', 'super_admin'].includes(userRole)) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const result = await pool.query(
            `SELECT 
                ps.*,
                u.full_name as student_name,
                u.email as student_email,
                (
                    SELECT snapshot_url FROM proctoring_recordings 
                    WHERE session_id = ps.id AND recording_type = 'snapshot'
                    ORDER BY uploaded_at DESC LIMIT 1
                ) as latest_snapshot
             FROM proctoring_sessions ps
             JOIN users u ON u.id = ps.user_id
             WHERE ps.quiz_id = $1 AND ps.status = 'active'
             ORDER BY ps.started_at DESC`,
            [quizId]
        );

        res.json({
            liveSessions: result.rows,
        });
    } catch (error) {
        console.error('Get live sessions error:', error);
        res.status(500).json({ error: 'Failed to get live sessions' });
    }
};
