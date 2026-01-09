import { Request, Response } from 'express';
import { pool } from '../config/database';
import ExcelJS from 'exceljs';

/**
 * Get overall platform statistics
 * GET /api/v1/analytics/overview
 */
export const getPlatformOverview = async (req: Request, res: Response): Promise<void> => {
    try {
        // Total users by role
        const usersResult = await pool.query(`
      SELECT r.role_name, COUNT(*) as count
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.deleted_at IS NULL
      GROUP BY r.role_name
    `);

        // Total courses
        const coursesResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE is_published = true) as published,
        COUNT(*) FILTER (WHERE is_published = false) as draft
      FROM courses
      WHERE deleted_at IS NULL
    `);

        // Total enrollments
        const enrollmentsResult = await pool.query(`
      SELECT COUNT(*) as total
      FROM enrollments
      WHERE status = 'active'
    `);

        // Recent activity (last 30 days)
        const activityResult = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM enrollments
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

        res.json({
            users: usersResult.rows,
            courses: coursesResult.rows[0],
            enrollments: enrollmentsResult.rows[0],
            recentActivity: activityResult.rows,
        });
    } catch (error) {
        console.error('Get platform overview error:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
};

/**
 * Get course analytics
 * GET /api/v1/analytics/courses/:courseId
 */
export const getCourseAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId } = req.params;

        // Enrollment stats
        const enrollmentStats = await pool.query(`
      SELECT 
        COUNT(*) as total_enrolled,
        COUNT(*) FILTER (WHERE progress_percentage >= 100) as completed,
        AVG(progress_percentage) as avg_progress
      FROM enrollments
      WHERE course_id = $1 AND status = 'active'
    `, [courseId]);

        // Quiz performance
        const quizStats = await pool.query(`
      SELECT 
        q.title,
        COUNT(qa.id) as attempts,
        AVG(qa.score) as avg_score,
        COUNT(*) FILTER (WHERE qa.is_passed = true) as passed
      FROM quizzes q
      LEFT JOIN quiz_attempts qa ON q.id = qa.quiz_id
      WHERE q.course_id = $1
      GROUP BY q.id, q.title
    `, [courseId]);

        // Enrollment trend (last 12 months)
        const enrollmentTrend = await pool.query(`
      SELECT 
        DATE_TRUNC('month', enrolled_at) as month,
        COUNT(*) as enrollments
      FROM enrollments
      WHERE course_id = $1
        AND enrolled_at >= CURRENT_DATE - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', enrolled_at)
      ORDER BY month
    `, [courseId]);

        res.json({
            enrollmentStats: enrollmentStats.rows[0],
            quizStats: quizStats.rows,
            enrollmentTrend: enrollmentTrend.rows,
        });
    } catch (error) {
        console.error('Get course analytics error:', error);
        res.status(500).json({ error: 'Failed to fetch course analytics' });
    }
};

/**
 * Get student progress report
 * GET /api/v1/analytics/students/:userId
 */
export const getStudentProgress = async (req: Request, res: Response): Promise<void> => {
    try {
        const { userId } = req.params;

        // Enrolled courses with progress
        const coursesProgress = await pool.query(`
      SELECT 
        c.id,
        c.code,
        c.title,
        e.enrolled_at,
        e.progress_percentage,
        e.last_accessed_at,
        e.status
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.user_id = $1 AND e.status = 'active'
      ORDER BY e.enrolled_at DESC
    `, [userId]);

        // Quiz attempts with scores
        const quizAttempts = await pool.query(`
      SELECT 
        q.title as quiz_title,
        c.title as course_title,
        qa.started_at,
        qa.submitted_at,
        qa.score,
        qa.is_passed,
        qa.time_spent_minutes
      FROM quiz_attempts qa
      JOIN quizzes q ON qa.quiz_id = q.id
      JOIN courses c ON q.course_id = c.id
      WHERE qa.user_id = $1
      ORDER BY qa.started_at DESC
      LIMIT 20
    `, [userId]);

        // Overall statistics
        const overallStats = await pool.query(`
      SELECT 
        COUNT(DISTINCT e.course_id) as courses_enrolled,
        COUNT(DISTINCT e.course_id) FILTER (WHERE e.progress_percentage >= 100) as courses_completed,
        AVG(qa.score) as avg_quiz_score,
        SUM(qa.time_spent_minutes) as total_study_time
      FROM enrollments e
      LEFT JOIN quiz_attempts qa ON qa.user_id = e.user_id
      WHERE e.user_id = $1
    `, [userId]);

        res.json({
            coursesProgress: coursesProgress.rows,
            quizAttempts: quizAttempts.rows,
            overallStats: overallStats.rows[0],
        });
    } catch (error) {
        console.error('Get student progress error:', error);
        res.status(500).json({ error: 'Failed to fetch student progress' });
    }
};

/**
 * Get engagement metrics
 * GET /api/v1/analytics/engagement
 */
export const getEngagementMetrics = async (req: Request, res: Response): Promise<void> => {
    try {
        const { startDate, endDate } = req.query;

        // Active users (logged in last 7 days)
        const activeUsers = await pool.query(`
      SELECT COUNT(DISTINCT user_id) as count
      FROM user_sessions
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
    `);

        // Daily active users (last 30 days)
        const dailyActiveUsers = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(DISTINCT user_id) as active_users
      FROM user_sessions
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

        // Course completion rate
        const completionRate = await pool.query(`
      SELECT 
        COUNT(*) FILTER (WHERE progress_percentage >= 100)::float / 
        NULLIF(COUNT(*), 0) * 100 as completion_rate
      FROM enrollments
      WHERE status = 'active'
    `);

        // Quiz participation
        const quizParticipation = await pool.query(`
      SELECT 
        COUNT(DISTINCT user_id) as participants,
        COUNT(*) as total_attempts,
        AVG(score) as avg_score
      FROM quiz_attempts
      WHERE started_at >= CURRENT_DATE - INTERVAL '30 days'
    `);

        res.json({
            activeUsers: activeUsers.rows[0].count,
            dailyActiveUsers: dailyActiveUsers.rows,
            completionRate: completionRate.rows[0].completion_rate || 0,
            quizParticipation: quizParticipation.rows[0],
        });
    } catch (error) {
        console.error('Get engagement metrics error:', error);
        res.status(500).json({ error: 'Failed to fetch engagement metrics' });
    }
};

/**
 * Export report to Excel
 * GET /api/v1/analytics/export/:type
 */
export const exportReport = async (req: Request, res: Response): Promise<void> => {
    try {
        const { type } = req.params; // students, courses, quizzes

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Report');

        if (type === 'students') {
            // Export student data
            const students = await pool.query(`
        SELECT 
          u.id,
          u.email,
          u.first_name,
          u.last_name,
          COUNT(DISTINCT e.course_id) as enrolled_courses,
          AVG(qa.score) as avg_score
        FROM users u
        LEFT JOIN enrollments e ON u.id = e.user_id
        LEFT JOIN quiz_attempts qa ON u.id = qa.user_id
        WHERE u.role_id = (SELECT id FROM roles WHERE role_name = 'student')
        GROUP BY u.id
        ORDER BY u.last_name
      `);

            worksheet.columns = [
                { header: 'ID', key: 'id', width: 10 },
                { header: 'Email', key: 'email', width: 30 },
                { header: 'First Name', key: 'first_name', width: 20 },
                { header: 'Last Name', key: 'last_name', width: 20 },
                { header: 'Enrolled Courses', key: 'enrolled_courses', width: 15 },
                { header: 'Avg Score', key: 'avg_score', width: 12 },
            ];

            worksheet.addRows(students.rows);
        } else if (type === 'courses') {
            // Export course data
            const courses = await pool.query(`
        SELECT 
          c.code,
          c.title,
          COUNT(e.id) as enrollments,
          c.is_published
        FROM courses c
        LEFT JOIN enrollments e ON c.id = e.course_id
        WHERE c.deleted_at IS NULL
        GROUP BY c.id
        ORDER BY c.title
      `);

            worksheet.columns = [
                { header: 'Code', key: 'code', width: 15 },
                { header: 'Title', key: 'title', width: 40 },
                { header: 'Enrollments', key: 'enrollments', width: 15 },
                { header: 'Published', key: 'is_published', width: 12 },
            ];

            worksheet.addRows(courses.rows);
        }

        // Set response headers for download
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${type}_report.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error('Export report error:', error);
        res.status(500).json({ error: 'Failed to export report' });
    }
};
