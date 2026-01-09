import { pool } from './config/database';

async function updateToAdmin() {
    try {
        // Get admin role id
        const roleResult = await pool.query(
            "SELECT id FROM roles WHERE name = 'admin'"
        );

        if (roleResult.rows.length === 0) {
            console.error('❌ Admin role not found');
            process.exit(1);
        }

        const adminRoleId = roleResult.rows[0].id;

        // Find user with first_name = 'admin' or first_name LIKE 'admin'
        const userResult = await pool.query(
            `SELECT id, email, first_name, last_name, role_id FROM users 
       WHERE LOWER(first_name) = 'admin' OR LOWER(email) LIKE '%admin%'
       ORDER BY created_at DESC
       LIMIT 1`
        );

        if (userResult.rows.length === 0) {
            console.error('❌ No user found with admin in name or email');
            console.log('Checking all users...');

            const allUsers = await pool.query('SELECT id, email, first_name, last_name FROM users LIMIT 10');
            console.log('Recent users:', allUsers.rows);
            process.exit(1);
        }

        const user = userResult.rows[0];
        console.log('Found user:', user);

        // Update to admin role
        await pool.query(
            'UPDATE users SET role_id = $1 WHERE id = $2',
            [adminRoleId, user.id]
        );

        console.log('✅ User updated to admin role successfully!');
        console.log('Email:', user.email);
        console.log('Name:', user.first_name, user.last_name);
        console.log('\nYou can now login as admin with this email.');

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

updateToAdmin();
