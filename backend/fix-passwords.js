const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'lms_db',
    user: 'lms_user',
    password: 'lms_password_2025'
});

async function updatePasswords() {
    try {
        const hash = await bcrypt.hash('test123', 10);
        console.log('Generated hash:', hash);

        const result = await pool.query('UPDATE users SET password_hash = $1', [hash]);
        console.log('Updated rows:', result.rowCount);

        await pool.end();
    } catch (error) {
        console.error('Error:', error);
        await pool.end();
    }
}

updatePasswords();
