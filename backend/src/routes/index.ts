import express from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import courseRoutes from './course.routes';
import quizRoutes from './quiz.routes';
import uploadRoutes from './upload.routes';
import sebRoutes from './seb.routes';
import analyticsRoutes from './analytics.routes';
import announcementRoutes from './announcement.routes';
import certificateRoutes from './certificate.routes';
import forumRoutes from './forum.routes';
import scormRoutes from './scorm.routes';
import gamificationRoutes from './gamification.routes';
import messagingRoutes from './messaging.routes';
import reviewRoutes from './review.routes';
import dashboardRoutes from './dashboard.routes';
import questionBankRoutes from './question-bank.routes';
import integrationRoutes from './integration.routes';
import rubricRoutes from './rubric.routes';
import moduleRoutes from './module.routes';
import omrRoutes from './omr.routes';
import progressRoutes from './progress.routes';
import proctoringRoutes from './proctoring.routes';
import notificationRoutes from './notification.routes';

const router = express.Router();

// API v1 routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use(quizRoutes); // Quiz routes are prefixed in the route file
router.use(uploadRoutes); // Upload routes are prefixed in the route file
router.use('/seb', sebRoutes);
router.use('/question-banks', questionBankRoutes);
router.use('/integrations', integrationRoutes);
router.use('/rubrics', rubricRoutes);
router.use(moduleRoutes); // New Route
router.use('/omr', omrRoutes); // OMR Scanner routes
router.use('/progress', progressRoutes); // Progress tracking routes
router.use('/proctoring', proctoringRoutes); // Proctoring system routes
router.use('/notifications', notificationRoutes); // Push notifications routes
router.use(analyticsRoutes); // Analytics routes are prefixed
router.use(announcementRoutes); // Announcement routes are prefixed
router.use(certificateRoutes); // Certificate routes are prefixed
router.use(forumRoutes); // Forum routes are prefixed
router.use(scormRoutes); // SCORM routes are prefixed
router.use(gamificationRoutes); // Gamification routes are prefixed
router.use(messagingRoutes); // Messaging routes are prefixed
router.use(reviewRoutes); // Review routes are prefixed
router.use(dashboardRoutes); // Dashboard routes are prefixed

// API info endpoint
router.get('/', (req, res) => {
    res.json({
        message: 'LMS Platform API v1',
        version: '1.0.0',
        endpoints: {
            auth: '/api/v1/auth',
            health: '/health',
        },
        documentation: '/api-docs',
    });
});

export default router;
