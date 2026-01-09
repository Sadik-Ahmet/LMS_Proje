import { Request, Response } from 'express';
import pool from '../config/database';
import sharp from 'sharp';
import { uploadFile, BUCKETS } from '../config/minio';
import { randomUUID } from 'crypto';
import path from 'path';
import fs from 'fs';

/**
 * Upload scanned OMR image
 * POST /api/v1/omr/upload
 */
export const uploadScanImage = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Upload to MinIO
        const fileExtension = path.extname(file.originalname);
        const fileName = `${randomUUID()}${fileExtension}`;
        const imageUrl = await uploadFile(
            BUCKETS.OMR_SCANS,
            fileName,
            file.buffer,
            file.mimetype
        );

        // Create scan record in database
        const result = await pool.query(
            `INSERT INTO omr_scans (user_id, original_image_url, scan_status)
       VALUES ($1, $2, 'pending')
       RETURNING id, original_image_url, scan_status, created_at`,
            [userId, imageUrl]
        );

        res.status(201).json({
            message: 'Image uploaded successfully',
            scan: result.rows[0],
        });
    } catch (error) {
        console.error('Upload scan error:', error);
        res.status(500).json({ error: 'Failed to upload scan image' });
    }
};

/**
 * Process OMR data (save detected answers)
 * POST /api/v1/omr/process
 */
export const processOMRData = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { scanId, detectedAnswers, confidenceScores, processingTime } = req.body;

        if (!scanId || !detectedAnswers) {
            return res.status(400).json({ error: 'scanId and detectedAnswers are required' });
        }

        // Verify scan belongs to user
        const scanCheck = await pool.query(
            'SELECT id FROM omr_scans WHERE id = $1 AND user_id = $2',
            [scanId, userId]
        );

        if (scanCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Scan not found or access denied' });
        }

        // Update scan with detected answers
        const result = await pool.query(
            `UPDATE omr_scans
       SET detected_answers = $1,
           confidence_scores = $2,
           processing_time_ms = $3,
           scan_status = 'validated',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
            [
                JSON.stringify(detectedAnswers),
                JSON.stringify(confidenceScores || {}),
                processingTime || 0,
                scanId,
                userId,
            ]
        );

        res.json({
            message: 'OMR data processed successfully',
            scan: result.rows[0],
        });
    } catch (error) {
        console.error('Process OMR error:', error);
        res.status(500).json({ error: 'Failed to process OMR data' });
    }
};

/**
 * Submit OMR scan to a quiz
 * POST /api/v1/omr/submit
 */
export const submitOMRToQuiz = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { scanId, quizId } = req.body;

        if (!scanId || !quizId) {
            return res.status(400).json({ error: 'scanId and quizId are required' });
        }

        // Get scan data
        const scanResult = await pool.query(
            'SELECT * FROM omr_scans WHERE id = $1 AND user_id = $2',
            [scanId, userId]
        );

        if (scanResult.rows.length === 0) {
            return res.status(404).json({ error: 'Scan not found' });
        }

        const scan = scanResult.rows[0];

        if (scan.scan_status !== 'validated') {
            return res.status(400).json({ error: 'Scan must be validated before submission' });
        }

        // Check if quiz exists and user has access
        const quizResult = await pool.query(
            `SELECT q.*, e.user_id 
       FROM quizzes q
       LEFT JOIN enrollments e ON e.course_id = q.course_id
       WHERE q.id = $1 AND e.user_id = $2`,
            [quizId, userId]
        );

        if (quizResult.rows.length === 0) {
            return res.status(404).json({ error: 'Quiz not found or access denied' });
        }

        // Create quiz attempt from OMR data
        const detectedAnswers = scan.detected_answers;

        // Get quiz questions
        const questionsResult = await pool.query(
            `SELECT id, correct_answer FROM quiz_questions WHERE quiz_id = $1 ORDER BY order_index`,
            [quizId]
        );

        const questions = questionsResult.rows;
        let correctCount = 0;
        const answers = [];

        // Match detected answers with quiz questions
        for (let i = 0; i < questions.length; i++) {
            const questionNumber = i + 1;
            const detectedAnswer = detectedAnswers[questionNumber];
            const question = questions[i];

            if (detectedAnswer) {
                const isCorrect = detectedAnswer === question.correct_answer;
                if (isCorrect) correctCount++;

                answers.push({
                    questionId: question.id,
                    selectedAnswer: detectedAnswer,
                    isCorrect,
                });
            }
        }

        const score = questions.length > 0 ? (correctCount / questions.length) * 100 : 0;

        // Create quiz attempt
        const attemptResult = await pool.query(
            `INSERT INTO quiz_attempts (quiz_id, user_id, score, answers, completed_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
       RETURNING id, score`,
            [quizId, userId, score, JSON.stringify(answers)]
        );

        // Update scan status
        await pool.query(
            `UPDATE omr_scans SET quiz_id = $1, scan_status = 'submitted' WHERE id = $2`,
            [quizId, scanId]
        );

        res.json({
            message: 'OMR submitted to quiz successfully',
            attempt: attemptResult.rows[0],
            correctAnswers: correctCount,
            totalQuestions: questions.length,
            score: score.toFixed(2),
        });
    } catch (error) {
        console.error('Submit OMR error:', error);
        res.status(500).json({ error: 'Failed to submit OMR to quiz' });
    }
};

/**
 * Get OMR templates
 * GET /api/v1/omr/templates
 */
export const getOMRTemplates = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(
            'SELECT * FROM omr_templates ORDER BY created_at DESC'
        );

        res.json({ templates: result.rows });
    } catch (error) {
        console.error('Get templates error:', error);
        res.status(500).json({ error: 'Failed to get templates' });
    }
};

/**
 * Get user's OMR scans
 * GET /api/v1/omr/scans
 */
export const getUserScans = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { page = 1, limit = 20 } = req.query;

        const offset = (Number(page) - 1) * Number(limit);

        const result = await pool.query(
            `SELECT 
        s.*,
        t.name as template_name,
        q.title as quiz_title
       FROM omr_scans s
       LEFT JOIN omr_templates t ON s.template_id = t.id
       LEFT JOIN quizzes q ON s.quiz_id = q.id
       WHERE s.user_id = $1
       ORDER BY s.created_at DESC
       LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        );

        const countResult = await pool.query(
            'SELECT COUNT(*) FROM omr_scans WHERE user_id = $1',
            [userId]
        );

        const total = parseInt(countResult.rows[0].count);

        res.json({
            scans: result.rows,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                totalPages: Math.ceil(total / Number(limit)),
            },
        });
    } catch (error) {
        console.error('Get user scans error:', error);
        res.status(500).json({ error: 'Failed to get scans' });
    }
};

/**
 * Get single scan by ID
 * GET /api/v1/omr/scans/:id
 */
export const getScanById = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { id } = req.params;

        const result = await pool.query(
            `SELECT 
        s.*,
        t.name as template_name,
        t.template_config,
        q.title as quiz_title
       FROM omr_scans s
       LEFT JOIN omr_templates t ON s.template_id = t.id
       LEFT JOIN quizzes q ON s.quiz_id = q.id
       WHERE s.id = $1 AND s.user_id = $2`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Scan not found' });
        }

        res.json({ scan: result.rows[0] });
    } catch (error) {
        console.error('Get scan error:', error);
        res.status(500).json({ error: 'Failed to get scan' });
    }
};

/**
 * Delete scan
 * DELETE /api/v1/omr/scans/:id
 */
export const deleteScan = async (req: Request, res: Response) => {
    try {
        const userId = (req.user as any)?.id;
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM omr_scans WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Scan not found' });
        }

        res.json({ message: 'Scan deleted successfully' });
    } catch (error) {
        console.error('Delete scan error:', error);
        res.status(500).json({ error: 'Failed to delete scan' });
    }
};

/**
 * Load answer key from JSON file
 */
const loadAnswerKey = (keyId?: string): any => {
    const dataDir = path.join(__dirname, '../../data');
    const keyFile = keyId ? `${keyId}.json` : 'sample-answer-key.json';
    const keyPath = path.join(dataDir, keyFile);

    if (fs.existsSync(keyPath)) {
        const content = fs.readFileSync(keyPath, 'utf-8');
        return JSON.parse(content);
    }
    return null;
};

/**
 * Verify scanned answers against answer key
 * POST /api/v1/omr/verify
 */
export const verifyWithAnswerKey = async (req: Request, res: Response) => {
    try {
        const { answers, answerKeyId, section } = req.body;

        if (!answers || typeof answers !== 'object') {
            return res.status(400).json({ error: 'answers object is required' });
        }

        // Load answer key
        const answerKey = loadAnswerKey(answerKeyId);

        if (!answerKey) {
            return res.status(404).json({ error: 'Answer key not found' });
        }

        // Determine which section to verify
        let correctAnswers: Record<string, string> = {};

        if (section && answerKey.sections[section]) {
            correctAnswers = answerKey.sections[section].questions;
        } else {
            // Merge all sections if no specific section requested
            for (const sec of Object.values(answerKey.sections) as any[]) {
                Object.assign(correctAnswers, sec.questions);
            }
        }

        // Compare answers
        const scoring = answerKey.scoring || { correctPoints: 1, wrongPoints: 0, emptyPoints: 0 };
        let correctCount = 0;
        let wrongCount = 0;
        let emptyCount = 0;
        let totalScore = 0;

        const results: Array<{
            question: string;
            studentAnswer: string | null;
            correctAnswer: string;
            isCorrect: boolean;
            points: number;
        }> = [];

        for (const [questionNum, correctAnswer] of Object.entries(correctAnswers)) {
            const studentAnswer = answers[questionNum] || null;

            let isCorrect = false;
            let points = 0;

            if (!studentAnswer) {
                emptyCount++;
                points = scoring.emptyPoints;
            } else if (studentAnswer === correctAnswer) {
                correctCount++;
                isCorrect = true;
                points = scoring.correctPoints;
            } else {
                wrongCount++;
                points = scoring.wrongPoints;
            }

            totalScore += points;

            results.push({
                question: questionNum,
                studentAnswer,
                correctAnswer: correctAnswer as string,
                isCorrect,
                points
            });
        }

        // Sort results by question number
        results.sort((a, b) => parseInt(a.question) - parseInt(b.question));

        const totalQuestions = Object.keys(correctAnswers).length;
        const percentage = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;

        res.json({
            success: true,
            examInfo: {
                name: answerKey.name,
                examType: answerKey.examType,
                section: section || 'all'
            },
            summary: {
                totalQuestions,
                correct: correctCount,
                wrong: wrongCount,
                empty: emptyCount,
                score: totalScore.toFixed(2),
                percentage: percentage.toFixed(1)
            },
            scoring: {
                correctPoints: scoring.correctPoints,
                wrongPoints: scoring.wrongPoints,
                emptyPoints: scoring.emptyPoints
            },
            details: results
        });
    } catch (error) {
        console.error('Verify answers error:', error);
        res.status(500).json({ error: 'Failed to verify answers' });
    }
};

/**
 * Get available answer keys
 * GET /api/v1/omr/answer-keys
 */
export const getAnswerKeys = async (req: Request, res: Response) => {
    try {
        const dataDir = path.join(__dirname, '../../data');

        if (!fs.existsSync(dataDir)) {
            return res.json({ answerKeys: [] });
        }

        const files = fs.readdirSync(dataDir);
        const answerKeys = files
            .filter(f => f.endsWith('.json'))
            .map(f => {
                try {
                    const content = fs.readFileSync(path.join(dataDir, f), 'utf-8');
                    const data = JSON.parse(content);
                    return {
                        id: f.replace('.json', ''),
                        name: data.name,
                        examType: data.examType,
                        sections: Object.keys(data.sections || {})
                    };
                } catch {
                    return null;
                }
            })
            .filter(Boolean);

        res.json({ answerKeys });
    } catch (error) {
        console.error('Get answer keys error:', error);
        res.status(500).json({ error: 'Failed to get answer keys' });
    }
};

/**
 * Analyze OMR image and return results (no database save yet)
 * POST /api/v1/omr/analyze
 */
export const analyzeOMR = async (req: Request, res: Response) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // 1. Load image
        const image = sharp(file.buffer);
        const metadata = await image.metadata();
        const width = metadata.width || 1000;
        const height = metadata.height || 1400;

        // 2. Preprocess (Grayscale, Threshold)
        // We will work with raw pixel data
        const rawBuffer = await image
            .resize(1000, 1400, { fit: 'fill' }) // Normalize size
            .grayscale()
            .raw()
            .toBuffer();

        // 3. Define Grid (15 Rows, 4 Cols) - Matched to 15-question optical form
        // Grid layout adjusted for the uploaded optical form (15 SORU)
        const rows = 15;
        const cols = 4;
        const startY = 0.2 * 1400; // Start at 20% height
        const endY = 0.8 * 1400;   // End at 80% height
        const startX = 0.1 * 1000; // Start at 10% width
        const endX = 0.9 * 1000;   // End at 90% width

        const rowHeight = (endY - startY) / rows;
        const colWidth = (endX - startX) / cols;

        const answers: any = {};
        const options = ['A', 'B', 'C', 'D'];

        let totalBrightness = 0;
        let count = 0;

        // Helper to get average brightness of a region
        const getRegionBrightness = (r: number, c: number) => {
            const y1 = Math.floor(startY + r * rowHeight + rowHeight * 0.25); // Center 50% of cell
            const y2 = Math.floor(startY + r * rowHeight + rowHeight * 0.75);
            const x1 = Math.floor(startX + c * colWidth + colWidth * 0.25);
            const x2 = Math.floor(startX + c * colWidth + colWidth * 0.75);

            let sum = 0;
            let pixels = 0;

            for (let y = y1; y < y2; y++) {
                for (let x = x1; x < x2; x++) {
                    const idx = y * 1000 + x;
                    if (idx < rawBuffer.length) {
                        sum += rawBuffer[idx];
                        pixels++;
                    }
                }
            }
            return pixels > 0 ? sum / pixels : 255;
        };

        let correctCount = 0;
        // Mock "correct" answers for immediate feedback (Since user provided image implies specific pattern?)
        // Let's assume some correct answers for demo purposes or verify against a quiz if provided.
        // For now, just return what we detected.

        for (let r = 0; r < rows; r++) {
            let minBrightness = 255;
            let selectedOption = null;

            for (let c = 0; c < cols; c++) {
                const brightness = getRegionBrightness(r, c);
                if (brightness < minBrightness) {
                    minBrightness = brightness;
                    // Simple threshold: valid mark must be significantly darker than white (~200?)
                    // If paper is white (255) and mark is dark (<100).
                    if (brightness < 180) { // Threshold
                        selectedOption = options[c];
                    }
                }
            }

            if (selectedOption) {
                answers[r + 1] = selectedOption;
            }
        }

        // Calculate score (Demo logic: Random correct answers or just return detected)
        // Return detected for client confirmation
        res.json({
            success: true,
            answers,
            totalQuestions: rows,
            score: 0, // Client can calculate or we verify against a key later
            // Debug info
            detectedCount: Object.keys(answers).length
        });

    } catch (error) {
        console.error('OMR Analysis Error:', error);
        res.status(500).json({ error: 'Failed to analyze OMR image' });
    }
};
