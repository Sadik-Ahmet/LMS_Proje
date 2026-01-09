import { Request, Response } from 'express';
import { pool } from '../config/database';
import { cacheService } from '../config/redis';
import { hashPassword } from '../utils/password.util';

/**
 * GET /api/v1/users
 * Get all users (paginated, admin only)
 */
/**
 * GET /api/v1/users
 * Get all users (paginated, admin only)
 */
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const offset = (page - 1) * limit;
        const search = req.query.search as string || '';
        const role = req.query.role as string;

        let query = `
      SELECT u.id, u.email, u.first_name, u.last_name, r.name as role,
             u.is_active, u.is_verified, u.created_at, u.last_login_at
      FROM users u
      LEFT JOIN roles r ON u.role_id = r.id
      WHERE u.deleted_at IS NULL
    `;

        const params: any[] = [];
        let paramIndex = 1;

        // Search filter
        if (search) {
            query += ` AND (u.email ILIKE $${paramIndex} OR u.first_name ILIKE $${paramIndex} OR u.last_name ILIKE $${paramIndex})`;
            params.push(`%${search}%`);
            paramIndex++;
        }

        // Role filter
        if (role) {
            query += ` AND r.name = $${paramIndex}`;
            params.push(role);
            paramIndex++;
        }

        // Count total
        const countResult = await pool.query(
            query.replace(/SELECT.*FROM/, 'SELECT COUNT(*) FROM'),
            params
        );
        const total = parseInt(countResult.rows[0].count);

        // Add pagination
        query += ` ORDER BY u.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(limit, offset);

        const result = await pool.query(query, params);

        res.json({
            users: result.rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};

/**
 * GET /api/v1/users/:id
 * Get user by ID
 */
export const getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        // Check cache first
        const cacheKey = `user:${id}`;
        const cached = await cacheService.get(cacheKey);

        if (cached) {
            res.json({ user: JSON.parse(cached) });
            return;
        }

        const result = await pool.query(
            `SELECT u.id, u.email, u.first_name, u.last_name, r.name as role,
              u.is_active, u.is_verified, u.created_at, u.last_login_at
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1 AND u.deleted_at IS NULL`,
            [id]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const user = result.rows[0];

        // Cache for 5 minutes
        await cacheService.set(cacheKey, JSON.stringify(user), 300);

        res.json({ user });
    } catch (error) {
        console.error('Get user by ID error:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
};

/**
 * PUT /api/v1/users/:id
 * Update user
 */
export const updateUser = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { id } = req.params;
        const { firstName, lastName, phone, language, theme, biometricEnabled, twoFactorEnabled } = req.body;

        // Check if user exists
        const userCheck = await client.query(
            'SELECT id FROM users WHERE id = $1 AND deleted_at IS NULL',
            [id]
        );

        if (userCheck.rows.length === 0) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        // Check permission - users can only update their own profile unless admin
        if (req.user?.userId !== id && req.user?.role !== 'admin' && req.user?.role !== 'super_admin') {
            res.status(403).json({ error: 'You can only update your own profile' });
            return;
        }

        // Build update query dynamically
        const updates: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (firstName !== undefined) {
            updates.push(`first_name = $${paramIndex++}`);
            values.push(firstName);
        }
        if (lastName !== undefined) {
            updates.push(`last_name = $${paramIndex++}`);
            values.push(lastName);
        }
        if (phone !== undefined) {
            updates.push(`phone = $${paramIndex++}`);
            values.push(phone);
        }
        if (language !== undefined) {
            updates.push(`language = $${paramIndex++}`);
            values.push(language);
        }
        if (theme !== undefined) {
            updates.push(`theme = $${paramIndex++}`);
            values.push(theme);
        }
        if (biometricEnabled !== undefined) {
            updates.push(`biometric_enabled = $${paramIndex++}`);
            values.push(biometricEnabled);
        }
        if (twoFactorEnabled !== undefined) {
            updates.push(`two_factor_enabled = $${paramIndex++}`);
            values.push(twoFactorEnabled);
        }

        if (updates.length === 0) {
            res.status(400).json({ error: 'No fields to update' });
            return;
        }

        values.push(id);
        const query = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex} AND deleted_at IS NULL
      RETURNING id, email, first_name, last_name, phone, language, theme, biometric_enabled, two_factor_enabled
    `;

        const result = await client.query(query, values);

        // Invalidate cache
        await cacheService.del(`user:${id}`);

        res.json({
            message: 'User updated successfully',
            user: result.rows[0],
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update user' });
    } finally {
        client.release();
    }
};

/**
 * DELETE /api/v1/users/:id
 * Soft delete user (admin only)
 */
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { id } = req.params;

        // Check if user exists
        const userCheck = await client.query(
            'SELECT id, email FROM users WHERE id = $1 AND deleted_at IS NULL',
            [id]
        );

        if (userCheck.rows.length === 0) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        // Prevent self-deletion
        if (req.user?.userId === id) {
            res.status(400).json({ error: 'You cannot delete your own account' });
            return;
        }

        // Soft delete
        await client.query(
            'UPDATE users SET deleted_at = NOW() WHERE id = $1',
            [id]
        );

        // Revoke all sessions
        await client.query(
            'UPDATE user_sessions SET revoked = TRUE, revoked_at = NOW() WHERE user_id = $1',
            [id]
        );

        // Invalidate cache
        await cacheService.del(`user:${id}`);

        // Audit log
        await client.query(
            `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, changes)
       VALUES ($1, $2, $3, $4, $5)`,
            [
                req.user?.userId,
                'DELETE_USER',
                'user',
                id,
                JSON.stringify({ email: userCheck.rows[0].email }),
            ]
        );

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    } finally {
        client.release();
    }
};

/**
 * POST /api/v1/users (Admin only - create user)
 */
export const createUser = async (req: Request, res: Response): Promise<void> => {
    const client = await pool.connect();

    try {
        const { email, password, firstName, lastName, role = 'student' } = req.body;

        // Validate required fields
        if (!email || !password || !firstName || !lastName) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }

        // Validate role
        const validRoles = ['student', 'instructor', 'admin'];
        if (!validRoles.includes(role)) {
            res.status(400).json({ error: 'Invalid role' });
            return;
        }

        // Check if email already exists
        const existingUser = await client.query(
            'SELECT id FROM users WHERE email = $1',
            [email.toLowerCase()]
        );

        if (existingUser.rows.length > 0) {
            res.status(409).json({ error: 'Email already registered' });
            return;
        }

        // Get role_id
        const roleResult = await client.query(
            'SELECT id FROM roles WHERE name = $1',
            [role]
        );

        let roleId;
        if (roleResult.rows.length === 0) {
            const studentRole = await client.query('SELECT id FROM roles WHERE name = $1', ['student']);
            if (studentRole.rows.length > 0) {
                roleId = studentRole.rows[0].id;
            } else {
                const newRole = await client.query('INSERT INTO roles (name, display_name) VALUES ($1, $2) RETURNING id', [role, role]);
                roleId = newRole.rows[0].id;
            }
        } else {
            roleId = roleResult.rows[0].id;
        }

        // Hash password
        const passwordHash = await hashPassword(password);

        // Insert user
        const result = await client.query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role_id, is_verified)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING id, email, first_name, last_name, created_at`,
            [email.toLowerCase(), passwordHash, firstName, lastName, roleId]
        );

        const createdUser = result.rows[0];
        createdUser.role = role;

        res.status(201).json({
            message: 'User created successfully',
            user: createdUser,
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Failed to create user' });
    } finally {
        client.release();
    }
};
