
const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

async function checkTables() {
    try {
        const quizzes = await pool.query(`
        SELECT q.title, c.code, COUNT(qu.id) as question_count
        FROM quizzes q
        JOIN courses c ON q.course_id = c.id
        LEFT JOIN questions qu ON qu.quiz_id = q.id
        GROUP BY q.id, c.code, q.title
      `);
        console.log('Quizzes in DB:\n' + JSON.stringify(quizzes.rows, null, 2));
    } catch (err) {
        console.error('Error:', err);
    } finally {
        pool.end();
    }
}

checkTables();
