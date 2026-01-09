import express from 'express';
import * as userController from '../controllers/user.controller';
import { authenticateToken, requireRole } from '../middleware/auth.middleware';

const router = express.Router();

/**
 * @route GET /api/v1/users
 * @desc Get all users (paginated)
 * @access Admin only
 */
router.get(
    '/',
    authenticateToken,
    requireRole(['admin']),
    userController.getAllUsers
);

/**
 * @route POST /api/v1/users
 * @desc Create a new user
 * @access Admin only
 */
router.post(
    '/',
    authenticateToken,
    requireRole(['admin']),
    userController.createUser
);

/**
 * @route GET /api/v1/users/:id
 * @desc Get user by ID
 * @access Private (own profile) or Admin
 */
router.get('/:id', authenticateToken, userController.getUserById);

/**
 * @route PUT /api/v1/users/:id
 * @desc Update user
 * @access Private (own profile) or Admin
 */
router.put('/:id', authenticateToken, userController.updateUser);

/**
 * @route DELETE /api/v1/users/:id
 * @desc Delete user (soft delete)
 * @access Admin only
 */
router.delete(
    '/:id',
    authenticateToken,
    requireRole(['admin']),
    userController.deleteUser
);

export default router;
