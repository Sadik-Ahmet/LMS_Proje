import express from 'express';
import {
    getUserBadges,
    getUserPoints,
    getLeaderboard,
    getAvailableBadges,
    getUserAchievements,
    awardPoints,
    awardBadge,
    updateAchievementProgress,
} from '../controllers/gamification.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

// User badges and points
router.get('/users/:userId/badges', authenticateToken, getUserBadges);
router.get('/users/:userId/points', authenticateToken, getUserPoints);
router.get('/users/:userId/achievements', authenticateToken, getUserAchievements);

// Leaderboard
router.get('/gamification/leaderboard', getLeaderboard);
router.get('/gamification/badges', getAvailableBadges);

// Award (Admin/System only)
router.post(
    '/users/:userId/points',
    authenticateToken,
    requireRole(['admin', 'super_admin']),
    awardPoints
);

router.post(
    '/users/:userId/badges',
    authenticateToken,
    requireRole(['admin', 'super_admin']),
    awardBadge
);

router.put(
    '/users/:userId/achievements/:achievementId',
    authenticateToken,
    updateAchievementProgress
);

export default router;
