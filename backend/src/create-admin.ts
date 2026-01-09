import { pool } from './config/database';
import { hashPassword } from './utils/password.util';

async function createAdmin() {
    try {
        const email = 'admin@lms.com';
        const password = 'Admin123!@#';
        const passwordHash = await hashPassword(password);

        // Get admin role id
        const roleResult = await pool.query(
            "SELECT id FROM roles WHERE name = 'admin'"
        );

        if (roleResult.rows.length === 0) {
            console.error('Admin role not found');
            process.exit(1);
        }

        const roleId = roleResult.rows[0].id;

        // Check if admin already exists
        const existingAdmin = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (existingAdmin.rows.length > 0) {
            console.log('Admin user already exists');
            process.exit(0);
        }

        // Create admin user
        const result = await pool.query(
            `INSERT INTO users (email, password_hash, first_name, last_name, role_id, is_verified, is_active)
       VALUES ($1, $2, $3, $4, $5, TRUE, TRUE)
       RETURNING id, email, first_name, last_name`,
            [email, passwordHash, 'Admin', 'User', roleId]
        );

        console.log('✅ Admin user created successfully:');
        console.log('Email:', result.rows[0].email);
        console.log('Password: Admin123!@#');
        console.log('\nYou can now login with these credentials.');

        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
}

createAdmin();
