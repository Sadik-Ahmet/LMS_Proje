import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get all rubrics
 * GET /api/v1/rubrics
 */
export const getRubrics = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await pool.query(`
            SELECT r.*, CONCAT(u.first_name, ' ', u.last_name) as instructor_name 
            FROM rubrics r
            LEFT JOIN users u ON r.instructor_id = u.id
            ORDER BY r.created_at DESC
        `);
        res.json({ rubrics: result.rows });
    } catch (error) {
        console.error('Get rubrics error:', error);
        res.status(500).json({ error: 'Failed to fetch rubrics' });
    }
};

/**
 * Create a full rubric with criteria and levels
 * POST /api/v1/rubrics
 */
export const createRubric = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();
    try {
        const { title, description, criteria } = req.body;
        const instructorId = (req.user as any)?.id;

        await client.query('BEGIN');

        // 1. Create Rubric
        const rubricRes = await client.query(
            'INSERT INTO rubrics (title, description, instructor_id) VALUES ($1, $2, $3) RETURNING *',
            [title, description, instructorId]
        );
        const rubric = rubricRes.rows[0];

        // 2. Create Criteria & Levels
        if (criteria && Array.isArray(criteria)) {
            for (const crit of criteria) {
                const criteriaRes = await client.query(
                    'INSERT INTO rubric_criteria (rubric_id, title, description, weight, order_index) VALUES ($1, $2, $3, $4, $5) RETURNING *',
                    [rubric.id, crit.title, crit.description, crit.weight || 1.0, crit.orderIndex || 0]
                );
                const criterion = criteriaRes.rows[0];

                if (crit.levels && Array.isArray(crit.levels)) {
                    for (const lvl of crit.levels) {
                        await client.query(
                            'INSERT INTO rubric_levels (criterion_id, title, description, points, order_index) VALUES ($1, $2, $3, $4, $5)',
                            [criterion.id, lvl.title, lvl.description, lvl.points, lvl.orderIndex || 0]
                        );
                    }
                }
            }
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Rubric created successfully', rubric });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Create rubric error:', error);
        res.status(500).json({ error: 'Failed to create rubric' });
    } finally {
        client.release();
    }
};

/**
 * Grade a submission
 * POST /api/v1/rubrics/:id/grade
 */
export const gradeSubmission = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();
    try {
        const { id: rubricId } = req.params;
        const { studentId, entityType, entityId, feedback, scores } = req.body;
        // scores: [{ criterionId, levelId, pointsAwarded }]
        const graderId = (req.user as any)?.id;

        await client.query('BEGIN');

        // Calculate Total Score
        let totalScore = 0;
        if (scores && Array.isArray(scores)) {
            scores.forEach((s: any) => {
                totalScore += parseFloat(s.pointsAwarded || 0);
            });
        }

        // 1. Insert Rubric Grade
        const gradeRes = await client.query(`
            INSERT INTO rubric_grades (rubric_id, student_id, entity_type, entity_id, total_score, feedback, graded_by)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *
        `, [rubricId, studentId, entityType, entityId, totalScore, feedback, graderId]);

        const grade = gradeRes.rows[0];

        // 2. Insert Grade Details
        if (scores && Array.isArray(scores)) {
            for (const s of scores) {
                await client.query(`
                    INSERT INTO rubric_grade_details (grade_id, criterion_id, level_id, points_awarded)
                    VALUES ($1, $2, $3, $4)
                `, [grade.id, s.criterionId, s.levelId, s.pointsAwarded]);
            }
        }

        await client.query('COMMIT');
        res.status(201).json({ message: 'Graded successfully', grade });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Grade submission error:', error);
        res.status(500).json({ error: 'Failed to submit grade' });
    } finally {
        client.release();
    }
};
