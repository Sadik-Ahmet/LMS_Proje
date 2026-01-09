
const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function testInsert() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL || `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
    });

    try {
        await client.connect();

        // 1. Get a course ID
        const courseRes = await client.query('SELECT id FROM courses LIMIT 1');
        if (courseRes.rows.length === 0) {
            console.log('No courses found, skipping test');
            return;
        }
        const courseId = courseRes.rows[0].id;
        console.log('Using course ID:', courseId);

        // 2. Try insert module
        console.log('Attempting insert...');
        const res = await client.query(`
            INSERT INTO course_modules (course_id, title, description, order_index, content_type)
            VALUES ($1, 'Test Module', 'Test Desc', 0, 'chapter')
            RETURNING id
        `, [courseId]);

        console.log('Insert parent success! ID:', res.rows[0].id);
        const parentId = res.rows[0].id;

        // 3. Try insert child
        console.log('Attempting child insert...');
        const childRes = await client.query(`
            INSERT INTO course_modules (course_id, parent_module_id, title, description, order_index, content_type)
            VALUES ($1, $2, 'Test Child', 'Child Desc', 0, 'text')
            RETURNING id
        `, [courseId, parentId]);
        console.log('Insert child success! ID:', childRes.rows[0].id);

        // Cleanup
        await client.query('DELETE FROM course_modules WHERE id = $1', [parentId]); // Cascade should handle child

    } catch (err) {
        console.error('INSERT FAILED:', err);
    } finally {
        await client.end();
    }
}

testInsert();
