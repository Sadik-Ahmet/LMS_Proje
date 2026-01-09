const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function seedAdmin() {
    // Construct DATABASE_URL from DB_* env vars
    const user = process.env.DB_USER || 'lms_user';
    const password = process.env.DB_PASSWORD;
    const host = process.env.DB_HOST || 'localhost';
    const port = process.env.DB_PORT || '5432';
    const database = process.env.DB_NAME || 'lms_db';

    const databaseUrl = `postgres://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
    const sslConfig = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false;

    const client = new Client({
        connectionString: databaseUrl,
        ssl: sslConfig
    });

    try {
        await client.connect();

        const email = 'admin@lms.com';
        const rawPassword = 'admin';
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(rawPassword, salt);

        const checkRes = await client.query('SELECT id FROM users WHERE email = $1', [email]);

        if (checkRes.rows.length > 0) {
            console.log('Admin user already exists');
        } else {
            // Ensure admin role exists
            let roleId;
            const roleRes = await client.query("SELECT id FROM roles WHERE name = 'admin'");
            if (roleRes.rows.length > 0) {
                roleId = roleRes.rows[0].id;
            } else {
                const newRole = await client.query("INSERT INTO roles (name, display_name) VALUES ('admin', 'System Admin') RETURNING id");
                roleId = newRole.rows[0].id;
            }

            await client.query(`
                INSERT INTO users (first_name, last_name, email, password_hash, role_id, is_active, is_verified)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, ['System', 'Admin', email, hash, roleId, true, true]);
            console.log(`Admin user created: ${email} / ${rawPassword}`);
        }

    } catch (err) {
        console.error('Error seeding admin:', err);
    } finally {
        await client.end();
    }
}

seedAdmin();
