import express from 'express';
import * as courseController from '../controllers/course.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

/**
 * @route GET /api/v1/courses
 * @desc Get all courses (paginated)
 * @access Public (published courses) / Private (all courses for admin)
 */
router.get('/', courseController.getAllCourses);

/**
 * @route POST /api/v1/courses
 * @desc Create a new course
 * @access Instructor, Admin
 */
router.post(
    '/',
    authenticateToken,
    requireRole(['instructor', 'admin', 'super_admin']),
    courseController.createCourse
);

/**
 * @route GET /api/v1/courses/:id
 * @desc Get course by ID
 * @access Public (if published) / Private (if not published, only instructor/admin)
 */
router.get('/:id', courseController.getCourseById);

/**
 * @route PUT /api/v1/courses/:id
 * @desc Update course
 * @access Instructor (own course) or Admin
 */
router.put(
    '/:id',
    authenticateToken,
    requireRole(['instructor', 'admin', 'super_admin']),
    courseController.updateCourse
);

/**
 * @route DELETE /api/v1/courses/:id
 * @desc Delete course (soft delete)
 * @access Admin only
 */
router.delete(
    '/:id',
    authenticateToken,
    requireRole(['admin', 'super_admin']),
    courseController.deleteCourse
);

/**
 * @route POST /api/v1/courses/:id/enroll
 * @desc Enroll in a course
 * @access Private (student)
 */
router.post('/:id/enroll', authenticateToken, courseController.enrollCourse);

/**
 * @route GET /api/v1/courses/:id/students
 * @desc Get enrolled students
 * @access Instructor (own course) or Admin
 */
router.get(
    '/:id/students',
    authenticateToken,
    requireRole(['instructor', 'admin', 'super_admin']),
    courseController.getCourseStudents
);

export default router;
