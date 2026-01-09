import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get all question banks
 * GET /api/v1/question-banks
 */
export const getQuestionBanks = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await pool.query(`
            SELECT qb.*, u.full_name as instructor_name, COUNT(q.id) as question_count
            FROM question_banks qb
            LEFT JOIN users u ON qb.instructor_id = u.id
            LEFT JOIN questions q ON qb.id = q.bank_id
            GROUP BY qb.id, u.full_name
            ORDER BY qb.created_at DESC
        `);
        res.json({ banks: result.rows });
    } catch (error) {
        console.error('Get question banks error:', error);
        res.status(500).json({ error: 'Failed to fetch question banks' });
    }
};

/**
 * Create a question bank
 * POST /api/v1/question-banks
 */
export const createQuestionBank = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description } = req.body;
        const instructorId = (req.user as any)?.id;

        const result = await pool.query(
            'INSERT INTO question_banks (title, description, instructor_id) VALUES ($1, $2, $3) RETURNING *',
            [title, description, instructorId]
        );
        res.status(201).json({ bank: result.rows[0] });
    } catch (error) {
        console.error('Create question bank error:', error);
        res.status(500).json({ error: 'Failed to create question bank' });
    }
};

/**
 * Add a question to a bank
 * POST /api/v1/question-banks/:bankId/questions
 */
export const addQuestionToBank = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();
    try {
        const { bankId } = req.params;
        const {
            type, difficulty_level, text, media_url, points_default,
            categoryId, options
        } = req.body;

        await client.query('BEGIN');

        // Insert Question
        const questionRes = await client.query(`
            INSERT INTO questions (bank_id, category_id, type, difficulty_level, text, media_url, points_default)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `, [bankId, categoryId, type, difficulty_level, text, media_url, points_default || 1]);

        const question = questionRes.rows[0];

        // Insert Options (if applicable)
        if (options && Array.isArray(options)) {
            for (const [index, opt] of options.entries()) {
                await client.query(`
                    INSERT INTO question_options (question_id, content, match_content, is_correct, order_index)
                    VALUES ($1, $2, $3, $4, $5)
                `, [question.id, opt.content, opt.matchContent, opt.isCorrect, index]);
            }
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Question added successfully', question });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Add question error:', error);
        res.status(500).json({ error: 'Failed to add question' });
    } finally {
        client.release();
    }
};

/**
 * Get questions from a bank
 * GET /api/v1/question-banks/:bankId/questions
 */
export const getQuestionsInBank = async (req: Request, res: Response): Promise<void> => {
    try {
        const { bankId } = req.params;
        const { type, difficulty, search } = req.query;

        let query = `
            SELECT q.*, qc.name as category_name 
            FROM questions q
            LEFT JOIN question_categories qc ON q.category_id = qc.id
            WHERE q.bank_id = $1
        `;
        const params: any[] = [bankId];
        let paramIndex = 2;

        if (type) {
            query += ` AND q.type = $${paramIndex}`;
            params.push(type);
            paramIndex++;
        }
        if (difficulty) {
            query += ` AND q.difficulty_level = $${paramIndex}`;
            params.push(difficulty);
            paramIndex++;
        }
        if (search) {
            query += ` AND q.text ILIKE $${paramIndex}`;
            params.push(`%${search}%`);
            paramIndex++;
        }

        query += ` ORDER BY q.created_at DESC`;

        const result = await pool.query(query, params);
        res.json({ questions: result.rows });
    } catch (error) {
        console.error('Get questions error:', error);
        res.status(500).json({ error: 'Failed to fetch questions' });
    }
};
