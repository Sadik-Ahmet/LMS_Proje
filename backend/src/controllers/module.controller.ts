import { Request, Response } from 'express';
import { pool } from '../config/database';
import { cacheService } from '../config/redis';

// --- Modules & Lessons (Unified in course_modules) ---

/**
 * Get all modules for a course with lessons
 * GET /api/v1/courses/:courseId/modules
 */
export const getCourseModules = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;

        // Fetch all course items (modules and lessons)
        const result = await pool.query(
            `SELECT * FROM course_modules 
             WHERE course_id = $1 
             ORDER BY order_index ASC`,
            [courseId]
        );

        const allItems = result.rows;

        // Separate modules (chapters) and lessons (items)
        const modules = allItems.filter(item => !item.parent_module_id);
        const lessons = allItems.filter(item => item.parent_module_id);

        const modulesWithLessons = modules.map(m => ({
            id: m.id,
            title: m.title,
            description: m.description,
            order_index: m.order_index,
            lessons: lessons
                .filter(l => l.parent_module_id === m.id)
                .sort((a, b) => a.order_index - b.order_index)
                .map(l => ({
                    id: l.id,
                    title: l.title,
                    content: l.description, // Mapping description to content as per seed
                    videoUrl: l.video_url, // Assuming video_url column exists or null
                    contentType: l.content_type,
                    order_index: l.order_index
                }))
        }));

        res.json({ modules: modulesWithLessons });
    } catch (error) {
        console.error('Get modules error:', error);
        res.status(500).json({ error: 'Failed to fetch modules' });
    }
};

/**
 * Create a module (Chapter)
 * POST /api/v1/courses/:courseId/modules
 */
export const createModule = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;
        const { title, description } = req.body;

        // Get max order index for root modules
        const orderRes = await pool.query(
            'SELECT COALESCE(MAX(order_index), -1) + 1 as next_order FROM course_modules WHERE course_id = $1 AND parent_module_id IS NULL',
            [courseId]
        );
        const nextOrder = orderRes.rows[0].next_order;

        const result = await pool.query(
            `INSERT INTO course_modules (course_id, title, description, order_index, content_type) 
             VALUES ($1, $2, $3, $4, 'chapter') 
             RETURNING id, title, description, order_index`,
            [courseId, title, description, nextOrder]
        );

        res.status(201).json({ module: result.rows[0] });
    } catch (error) {
        console.error('Create module error:', error);
        res.status(500).json({ error: 'Failed to create module' });
    }
};

/**
 * Update a module
 * PUT /api/v1/modules/:id
 */
export const updateModule = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { title, description } = req.body;

        const result = await pool.query(
            'UPDATE course_modules SET title = $1, description = $2 WHERE id = $3 RETURNING *',
            [title, description, id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Module not found' });
            return;
        }

        res.json({ module: result.rows[0] });
    } catch (error) {
        console.error('Update module error:', error);
        res.status(500).json({ error: 'Failed to update module' });
    }
};

/**
 * Delete a module
 * DELETE /api/v1/modules/:id
 */
export const deleteModule = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();
    try {
        const { id } = req.params;

        await client.query('BEGIN');

        // Delete children (lessons) first if integrity constraint exists, 
        // though CASCADE might handle it. Use manual delete to be safe.
        await client.query('DELETE FROM course_modules WHERE parent_module_id = $1', [id]);

        // Delete module
        const result = await client.query('DELETE FROM course_modules WHERE id = $1', [id]);

        if (result.rowCount === 0) {
            await client.query('ROLLBACK');
            res.status(404).json({ error: 'Module not found' });
            return;
        }

        await client.query('COMMIT');
        res.json({ message: 'Module deleted successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Delete module error:', error);
        res.status(500).json({ error: 'Failed to delete module' });
    } finally {
        client.release();
    }
};

/**
 * Reorder modules
 * PUT /api/v1/courses/:courseId/modules/reorder
 */
export const reorderModules = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();
    try {
        const { moduleIds } = req.body;

        await client.query('BEGIN');
        for (let i = 0; i < moduleIds.length; i++) {
            await client.query(
                'UPDATE course_modules SET order_index = $1 WHERE id = $2',
                [i, moduleIds[i]]
            );
        }
        await client.query('COMMIT');
        res.json({ message: 'Modules reordered successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Reorder modules error:', error);
        res.status(500).json({ error: 'Failed to reorder modules' });
    } finally {
        client.release();
    }
};

/**
 * Create a lesson
 * POST /api/v1/modules/:moduleId/lessons
 */
export const createLesson = async (req: Request, res: Response): Promise<void> => {
    try {
        const { moduleId } = req.params;
        const { title, content, videoUrl, contentType = 'text' } = req.body;

        // Get course_id from parent module
        const parentRes = await pool.query('SELECT course_id FROM course_modules WHERE id = $1', [moduleId]);
        if (parentRes.rows.length === 0) {
            res.status(404).json({ error: 'Parent module not found' });
            return;
        }
        const courseId = parentRes.rows[0].course_id;

        // Get max order index for lessons in this module
        const orderRes = await pool.query(
            'SELECT COALESCE(MAX(order_index), -1) + 1 as next_order FROM course_modules WHERE parent_module_id = $1',
            [moduleId]
        );
        const nextOrder = orderRes.rows[0].next_order;

        // We use 'description' to store content for now, as per schema observation
        const result = await pool.query(
            `INSERT INTO course_modules (course_id, parent_module_id, title, description, order_index, content_type) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING id, title, description as content, order_index, content_type`,
            [courseId, moduleId, title, content, nextOrder, contentType]
        );

        res.status(201).json({ lesson: result.rows[0] });
    } catch (error) {
        console.error('Create lesson error:', error);
        res.status(500).json({ error: 'Failed to create lesson' });
    }
};

/**
 * Update a lesson
 * PUT /api/v1/lessons/:id
 */
export const updateLesson = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { title, content, videoUrl } = req.body;

        // Mapping content -> description
        const result = await pool.query(
            'UPDATE course_modules SET title = $1, description = $2 WHERE id = $3 RETURNING id, title, description as content',
            [title, content, id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Lesson not found' });
            return;
        }

        res.json({ lesson: result.rows[0] });
    } catch (error) {
        console.error('Update lesson error:', error);
        res.status(500).json({ error: 'Failed to update lesson' });
    }
};

/**
 * Delete a lesson
 * DELETE /api/v1/lessons/:id
 */
export const deleteLesson = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM course_modules WHERE id = $1', [id]);
        res.json({ message: 'Lesson deleted successfully' });
    } catch (error) {
        console.error('Delete lesson error:', error);
        res.status(500).json({ error: 'Failed to delete lesson' });
    }
};

/**
 * Reorder lessons
 * PUT /api/v1/modules/:moduleId/lessons/reorder
 */
export const reorderLessons = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();
    try {
        const { lessonIds } = req.body;

        await client.query('BEGIN');
        for (let i = 0; i < lessonIds.length; i++) {
            await client.query(
                'UPDATE course_modules SET order_index = $1 WHERE id = $2',
                [i, lessonIds[i]]
            );
        }
        await client.query('COMMIT');
        res.json({ message: 'Lessons reordered successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Reorder lessons error:', error);
        res.status(500).json({ error: 'Failed to reorder lessons' });
    } finally {
        client.release();
    }
};

