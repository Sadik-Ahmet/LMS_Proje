import { Request, Response } from 'express';
import { pool } from '../config/database';
import { sendEnrollmentEmail, sendInstructorEnrollmentNotification } from '../services/email.service';
import { cacheService } from '../config/redis';

/**
 * GET /api/v1/courses
 * Get all courses (paginated)
 */
export const getAllCourses = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const offset = (page - 1) * limit;
        const search = req.query.search as string || '';
        const isPublished = req.query.published as string;

        let baseQuery = `
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE c.deleted_at IS NULL
    `;

        const params: any[] = [];
        let paramIndex = 1;

        // Search filter
        if (search) {
            baseQuery += ` AND (c.title ILIKE $${paramIndex} OR c.code ILIKE $${paramIndex} OR c.description ILIKE $${paramIndex})`;
            params.push(`%${search}%`);
            paramIndex++;
        }

        // Published filter
        if (isPublished === 'true' || isPublished === 'false') {
            baseQuery += ` AND c.is_published = $${paramIndex}`;
            params.push(isPublished === 'true');
            paramIndex++;
        }

        // Count total
        const countQuery = `SELECT COUNT(*) ${baseQuery}`;
        const countResult = await pool.query(countQuery, params);
        const total = countResult.rows.length > 0 ? parseInt(countResult.rows[0].count) : 0;

        // Data query
        const dataQuery = `
      SELECT c.id, c.code, c.title, c.description, c.language, c.level,
             c.duration_hours, c.thumbnail_url, c.is_published, c.is_featured,
             c.start_date, c.end_date, c.enrollment_limit, c.created_at,
             u.first_name || ' ' || u.last_name as instructor_name,
             u.id as instructor_id,
             (SELECT COUNT(*) FROM course_modules m WHERE m.course_id = c.id) as modules_count,
             (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id AND e.status = 'active') as enrolled_students
      ${baseQuery}
      ORDER BY c.created_at DESC 
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

        const dataParams = [...params, limit, offset];
        const result = await pool.query(dataQuery, dataParams);

        res.json({
            courses: result.rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get all courses error:', error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
};

/**
 * GET /api/v1/courses/:id
 * Get course by ID
 */
export const getCourseById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        // Check cache first
        const cacheKey = `course:${id}`;
        const cached = await cacheService.get(cacheKey);

        if (cached) {
            res.json({ course: JSON.parse(cached) });
            return;
        }

        const result = await pool.query(
            `SELECT c.*, 
              u.first_name || ' ' || u.last_name as instructor_name,
              u.id as instructor_id,
              u.email as instructor_email
       FROM courses c
       LEFT JOIN users u ON c.instructor_id = u.id
       WHERE c.id = $1 AND c.deleted_at IS NULL`,
            [id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Course not found' });
            return;
        }

        const course = result.rows[0];

        // Get modules count
        const modulesCount = await pool.query(
            'SELECT COUNT(*) FROM course_modules WHERE course_id = $1',
            [id]
        );
        course.modules_count = parseInt(modulesCount.rows[0].count);

        // Get enrollment count
        const enrollmentCount = await pool.query(
            "SELECT COUNT(*) FROM enrollments WHERE course_id = $1 AND status = 'active'",
            [id]
        );
        course.enrolled_students = parseInt(enrollmentCount.rows[0].count);

        // Cache for 5 minutes
        await cacheService.set(cacheKey, JSON.stringify(course), 300);

        res.json({ course });
    } catch (error) {
        console.error('Get course by ID error:', error);
        res.status(500).json({ error: 'Failed to fetch course' });
    }
};

/**
 * POST /api/v1/courses
 * Create new course (Instructor/Admin only)
 */
export const createCourse = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const {
            code,
            title,
            description,
            language = 'tr',
            level,
            durationHours,
            startDate,
            endDate,
            enrollmentLimit,
            passwordProtected = false,
            enrollmentPassword,
        } = req.body;

        // Validate required fields
        if (!code || !title) {
            res.status(400).json({ error: 'Code and title are required' });
            return;
        }

        // Check if code already exists
        const existingCourse = await client.query(
            'SELECT id FROM courses WHERE code = $1',
            [code]
        );

        if (existingCourse.rows.length > 0) {
            res.status(409).json({ error: 'Course code already exists' });
            return;
        }

        // Use current user as instructor
        const instructorId = req.user?.userId;

        // Insert course
        const result = await client.query(
            `INSERT INTO courses (
        code, title, description, instructor_id, language, level,
        duration_hours, start_date, end_date, enrollment_limit,
        password_protected, enrollment_password
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
            [
                code,
                title,
                description,
                instructorId,
                language,
                level,
                durationHours,
                startDate,
                endDate,
                enrollmentLimit,
                passwordProtected,
                enrollmentPassword,
            ]
        );

        res.status(201).json({
            message: 'Course created successfully',
            course: result.rows[0],
        });
    } catch (error) {
        console.error('Create course error:', error);
        res.status(500).json({ error: 'Failed to create course' });
    } finally {
        client.release();
    }
};

/**
 * PUT /api/v1/courses/:id
 * Update course (Instructor/Admin only)
 */
export const updateCourse = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { id } = req.params;
        const {
            title,
            description,
            language,
            level,
            durationHours,
            thumbnailUrl,
            coverImageUrl,
            startDate,
            endDate,
            enrollmentLimit,
            passwordProtected,
            enrollmentPassword,
            isPublished,
            isFeatured,
        } = req.body;

        // Check if course exists
        const courseCheck = await client.query(
            'SELECT instructor_id FROM courses WHERE id = $1 AND deleted_at IS NULL',
            [id]
        );

        if (courseCheck.rows.length === 0) {
            res.status(404).json({ error: 'Course not found' });
            return;
        }

        // Check permission - only instructor or admin can update
        const instructorId = courseCheck.rows[0].instructor_id;
        if (
            req.user?.userId !== instructorId &&
            req.user?.role !== 'admin' &&
            req.user?.role !== 'super_admin'
        ) {
            res.status(403).json({ error: 'You can only update your own courses' });
            return;
        }

        // Build update query dynamically
        const updates: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (title !== undefined) {
            updates.push(`title = $${paramIndex++}`);
            values.push(title);
        }
        if (description !== undefined) {
            updates.push(`description = $${paramIndex++}`);
            values.push(description);
        }
        if (language !== undefined) {
            updates.push(`language = $${paramIndex++}`);
            values.push(language);
        }
        if (level !== undefined) {
            updates.push(`level = $${paramIndex++}`);
            values.push(level);
        }
        if (durationHours !== undefined) {
            updates.push(`duration_hours = $${paramIndex++}`);
            values.push(durationHours);
        }
        if (thumbnailUrl !== undefined) {
            updates.push(`thumbnail_url = $${paramIndex++}`);
            values.push(thumbnailUrl);
        }
        if (coverImageUrl !== undefined) {
            updates.push(`cover_image_url = $${paramIndex++}`);
            values.push(coverImageUrl);
        }
        if (startDate !== undefined) {
            updates.push(`start_date = $${paramIndex++}`);
            values.push(startDate);
        }
        if (endDate !== undefined) {
            updates.push(`end_date = $${paramIndex++}`);
            values.push(endDate);
        }
        if (enrollmentLimit !== undefined) {
            updates.push(`enrollment_limit = $${paramIndex++}`);
            values.push(enrollmentLimit);
        }
        if (passwordProtected !== undefined) {
            updates.push(`password_protected = $${paramIndex++}`);
            values.push(passwordProtected);
        }
        if (enrollmentPassword !== undefined) {
            updates.push(`enrollment_password = $${paramIndex++}`);
            values.push(enrollmentPassword);
        }
        if (isPublished !== undefined) {
            updates.push(`is_published = $${paramIndex++}`);
            values.push(isPublished);
        }
        if (isFeatured !== undefined) {
            updates.push(`is_featured = $${paramIndex++}`);
            values.push(isFeatured);
        }

        if (updates.length === 0) {
            res.status(400).json({ error: 'No fields to update' });
            return;
        }

        values.push(id);
        const query = `
      UPDATE courses 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex} AND deleted_at IS NULL
      RETURNING *
    `;

        const result = await client.query(query, values);

        // Invalidate cache
        await cacheService.del(`course:${id}`);

        res.json({
            message: 'Course updated successfully',
            course: result.rows[0],
        });
    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({ error: 'Failed to update course' });
    } finally {
        client.release();
    }
};

/**
 * DELETE /api/v1/courses/:id
 * Soft delete course (Admin only)
 */
export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { id } = req.params;

        // Check if course exists
        const courseCheck = await client.query(
            'SELECT id, code, title FROM courses WHERE id = $1 AND deleted_at IS NULL',
            [id]
        );

        if (courseCheck.rows.length === 0) {
            res.status(404).json({ error: 'Course not found' });
            return;
        }

        // Soft delete
        await client.query(
            'UPDATE courses SET deleted_at = NOW() WHERE id = $1',
            [id]
        );

        // Invalidate cache
        await cacheService.del(`course:${id}`);

        // Audit log
        await client.query(
            `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, changes)
       VALUES ($1, $2, $3, $4, $5)`,
            [
                req.user?.userId,
                'DELETE_COURSE',
                'course',
                id,
                JSON.stringify({ code: courseCheck.rows[0].code, title: courseCheck.rows[0].title }),
            ]
        );

        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({ error: 'Failed to delete course' });
    } finally {
        client.release();
    }
};

/**
 * POST /api/v1/courses/:id/enroll
 * Enroll in a course
 */
export const enrollCourse = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { id } = req.params;
        const { password } = req.body;

        // Check if course exists and is published
        const courseResult = await client.query(
            `SELECT * FROM courses 
       WHERE id = $1 AND deleted_at IS NULL AND is_published = TRUE`,
            [id]
        );

        if (courseResult.rows.length === 0) {
            res.status(404).json({ error: 'Course not found or not published' });
            return;
        }

        const course = courseResult.rows[0];

        // Check enrollment limit
        if (course.enrollment_limit) {
            const enrollmentCount = await client.query(
                "SELECT COUNT(*) FROM enrollments WHERE course_id = $1 AND status = 'active'",
                [id]
            );
            const currentEnrollments = parseInt(enrollmentCount.rows[0].count);

            if (currentEnrollments >= course.enrollment_limit) {
                res.status(400).json({ error: 'Course enrollment limit reached' });
                return;
            }
        }

        // Check password if required
        if (course.password_protected && course.enrollment_password !== password) {
            res.status(403).json({ error: 'Invalid enrollment password' });
            return;
        }

        // Check if already enrolled
        const existingEnrollment = await client.query(
            'SELECT id, status FROM enrollments WHERE user_id = $1 AND course_id = $2',
            [req.user?.userId, id]
        );

        if (existingEnrollment.rows.length > 0) {
            const status = existingEnrollment.rows[0].status;
            if (status === 'active') {
                res.status(400).json({ error: 'Already enrolled in this course' });
                return;
            } else {
                // Reactivate enrollment
                await client.query(
                    "UPDATE enrollments SET status = 'active', enrolled_at = NOW() WHERE id = $1",
                    [existingEnrollment.rows[0].id]
                );
                res.json({ message: 'Enrollment reactivated successfully' });
                return;
            }
        }

        // Create enrollment
        await client.query(
            `INSERT INTO enrollments (user_id, course_id, role, status)
       VALUES ($1, $2, 'student', 'active')`,
            [req.user?.userId, id]
        );

        res.status(201).json({ message: 'Enrolled in course successfully' });
    } catch (error) {
        console.error('Enroll course error:', error);
        res.status(500).json({ error: 'Failed to enroll in course' });
    } finally {
        client.release();
    }
};

/**
 * GET /api/v1/courses/:id/students
 * Get enrolled students (Instructor/Admin only)
 */
export const getCourseStudents = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = (page - 1) * limit;

        // Check if course exists
        const courseCheck = await pool.query(
            'SELECT instructor_id FROM courses WHERE id = $1 AND deleted_at IS NULL',
            [id]
        );

        if (courseCheck.rows.length === 0) {
            res.status(404).json({ error: 'Course not found' });
            return;
        }

        // Check permission
        const instructorId = courseCheck.rows[0].instructor_id;
        if (
            req.user?.userId !== instructorId &&
            req.user?.role !== 'admin' &&
            req.user?.role !== 'super_admin'
        ) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        // Get students
        const result = await pool.query(
            `SELECT e.id as enrollment_id, e.status, e.progress, e.enrolled_at, e.completed_at,
              u.id, u.email, u.first_name, u.last_name, u.profile_image_url
       FROM enrollments e
       JOIN users u ON e.user_id = u.id
       WHERE e.course_id = $1
       ORDER BY e.enrolled_at DESC
       LIMIT $2 OFFSET $3`,
            [id, limit, offset]
        );

        // Count total
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM enrollments WHERE course_id = $1',
            [id]
        );
        const total = parseInt(countResult.rows[0].count);

        res.json({
            students: result.rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get course students error:', error);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
};
