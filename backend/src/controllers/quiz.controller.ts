import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get all exams for a course
 * GET /api/v1/courses/:courseId/quizzes
 */
export const getCourseQuizzes = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;

        const result = await pool.query(
            `SELECT id, course_id, title, exam_code, description, created_at
       FROM exams 
       WHERE course_id = $1
       ORDER BY created_at DESC`,
            [courseId]
        );

        res.json({
            quizzes: result.rows, // Keeping key as 'quizzes' for frontend compatibility if needed
            exams: result.rows,
            total: result.rows.length
        });
    } catch (error) {
        console.error('Get course exams error:', error);
        res.status(500).json({ error: 'Failed to fetch exams' });
    }
};

/**
 * Create a new exam
 * POST /api/v1/courses/:courseId/quizzes
 */
export const createQuiz = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const { title, description, examCode, questions } = req.body;

        if (!title || !examCode) {
            res.status(400).json({ error: 'Title and Exam Code are required' });
            return;
        }

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const result = await client.query(
                `INSERT INTO exams (course_id, title, description, exam_code)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
                [courseId, title, description, examCode]
            );

            const exam = result.rows[0];

            // Insert questions if provided
            if (questions && Array.isArray(questions)) {
                for (const q of questions) {
                    await client.query(
                        `INSERT INTO exam_questions (exam_id, question_number, question_text, correct_option, points)
             VALUES ($1, $2, $3, $4, $5)`,
                        [exam.id, q.questionNumber, q.text, q.correctOption, q.points || 1]
                    );
                }
            }

            await client.query('COMMIT');

            res.status(201).json({
                message: 'Exam created successfully',
                exam
            });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error: any) {
        console.error('Create exam error:', error);
        res.status(500).json({ error: 'Failed to create exam' });
    }
};

/**
 * Get exam details
 * GET /api/v1/quizzes/:quizId
 */
export const getQuizDetails = async (req: Request, res: Response): Promise<void> => {
    try {
        const { quizId } = req.params;

        const examResult = await pool.query(
            'SELECT * FROM exams WHERE id = $1',
            [quizId]
        );

        if (examResult.rows.length === 0) {
            res.status(404).json({ error: 'Exam not found' });
            return;
        }

        const questionsResult = await pool.query(
            'SELECT * FROM exam_questions WHERE exam_id = $1 ORDER BY question_number',
            [quizId]
        );

        res.json({
            exam: examResult.rows[0],
            questions: questionsResult.rows
        });
    } catch (error) {
        console.error('Get exam details error:', error);
        res.status(500).json({ error: 'Failed to fetch exam details' });
    }
};

/**
 * Submit OCR Scan results
 * POST /api/v1/ocr/submit
 */
export const submitOcrScan = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();
    try {
        const { examCode, studentId, answers, confidence } = req.body;
        // answers: { [questionNumber]: 'A' }

        // 1. Find Exam
        const examRes = await client.query('SELECT id FROM exams WHERE exam_code = $1', [examCode]);
        if (examRes.rows.length === 0) {
            res.status(404).json({ error: 'Exam code not found' });
            return;
        }
        const examId = examRes.rows[0].id;

        // 2. Find Student (by ID or student number map?) 
        // Assuming studentId passed is the DB PK for now, or we need a map.
        // If OCR reads a "School Number", we need to map to user_id.
        // For now, let's assume the passed studentId IS the user_id.
        const userRes = await client.query('SELECT id FROM users WHERE id = $1', [studentId]);
        if (userRes.rows.length === 0) {
            // Try to find by email or logic?
            // Or maybe studentId in request is actually the "school number" field (if we had one).
            // Let's assume passed ID is INT.
            res.status(404).json({ error: 'Student not found' });
            return;
        }
        const userId = userRes.rows[0].id;

        // 3. Score the exam
        const questionsRes = await client.query('SELECT question_number, correct_option, points FROM exam_questions WHERE exam_id = $1', [examId]);
        const questionMap = new Map();
        questionsRes.rows.forEach(q => questionMap.set(q.question_number, q));

        let score = 0;
        let totalMaxScore = 0;

        await client.query('BEGIN');

        // Create Attempt
        const attemptRes = await client.query(
            `INSERT INTO exam_attempts (exam_id, student_id, ocr_confidence, status)
             VALUES ($1, $2, $3, 'completed') RETURNING id`,
            [examId, userId, confidence]
        );
        const attemptId = attemptRes.rows[0].id;

        // Process Answers
        const answerEntries = Object.entries(answers); // [ ['1', 'A'], ['2', 'B'] ]

        for (const [qNumStr, selectedOpt] of answerEntries) {
            const qNum = parseInt(qNumStr);
            const question = questionMap.get(qNum);

            let isCorrect = false;

            if (question) {
                totalMaxScore += question.points || 1;
                if (String(selectedOpt).toUpperCase() === String(question.correct_option).toUpperCase()) {
                    isCorrect = true;
                    score += question.points || 1;
                }
            }

            await client.query(
                `INSERT INTO student_answers (attempt_id, question_number, selected_option, is_correct)
                 VALUES ($1, $2, $3, $4)`,
                [attemptId, qNum, selectedOpt, isCorrect]
            );
        }

        // Update Attempt with Score
        await client.query(
            `UPDATE exam_attempts SET score = $1 WHERE id = $2`,
            [score, attemptId]
        );

        await client.query('COMMIT');

        res.json({
            message: 'OCR submission successful',
            score,
            totalMaxScore,
            attemptId
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('OCR Submit error:', error);
        res.status(500).json({ error: 'Failed to submit exam results' });
    } finally {
        client.release();
    }
};

// Start and Submit implementations for Web can be similar to old ones but mapped to new tables
// For brevity, using placeholders or simplified versions for now
export const startQuizAttempt = async (req: Request, res: Response): Promise<void> => {
    res.status(501).json({ message: "Not implemented for new schema yet" });
};

export const submitQuizAttempt = async (req: Request, res: Response): Promise<void> => {
    res.status(501).json({ message: "Not implemented for new schema yet - use OCR submit" });
};

/**
 * Get all exams (global list for desktop/admin)
 * GET /api/v1/exams
 */
export const getAllExams = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await pool.query(
            `SELECT q.id, q.course_id, q.title, q.description, 
             q.is_published as is_active, q.created_at,
             'QUIZ-' || q.id as exam_code,
             COALESCE(
                 JSON_AGG(
                     JSON_BUILD_OBJECT(
                         'id', quest.id,
                         'text', quest.question_text,
                         'type', quest.question_type,
                         'points', quest.points
                     ) ORDER BY quest.order_index
                 ) FILTER (WHERE quest.id IS NOT NULL),
                 '[]'
             ) as questions
             FROM quizzes q
             LEFT JOIN questions quest ON q.id = quest.quiz_id
             GROUP BY q.id
             ORDER BY q.created_at DESC`
        );

        res.json({
            exams: result.rows,
            count: result.rows.length
        });
    } catch (error) {
        console.error('Get all exams error:', error);
        res.status(500).json({ error: 'Failed to fetch exams' });
    }
};

/**
 * Create a new exam (generic endpoint)
 * POST /api/v1/exams
 */
export const createExam = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description, exam_code, duration_minutes, course_id, is_active, start_date, end_date, questions } = req.body;

        if (!title || !exam_code || !course_id) {
            res.status(400).json({ error: 'Title, Exam Code, and Course ID are required' });
            return;
        }

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const result = await client.query(
                `INSERT INTO exams (course_id, title, description, exam_code, duration_minutes, is_active, start_date, end_date)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 RETURNING *`,
                [course_id, title, description, exam_code, duration_minutes || 60, is_active ?? true, start_date || new Date(), end_date]
            );

            const exam = result.rows[0];

            // Insert questions if provided
            if (questions && Array.isArray(questions)) {
                for (const [index, q] of questions.entries()) {
                    await client.query(
                        `INSERT INTO exam_questions (exam_id, question_number, question_text, correct_option, points, question_type, options)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                        [
                            exam.id,
                            index + 1,
                            q.text,
                            q.correctOption || q.correct_option || 'A',
                            q.points || 10,
                            q.type || 'multiple_choice',
                            JSON.stringify(q.options || [])
                        ]
                    );
                }
            }

            await client.query('COMMIT');

            res.status(201).json({
                message: 'Exam created successfully',
                exam
            });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error: any) {
        console.error('Create exam error:', error);
        res.status(500).json({ error: 'Failed to create exam' });
    }
};
