const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const client = new Client({
    connectionString: `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
});

async function checkData() {
    try {
        await client.connect();

        // 1. Check Student ID
        const userRes = await client.query("SELECT id FROM users WHERE email = 'student@lms.com'");
        const studentId = userRes.rows[0]?.id;
        console.log('Student ID:', studentId);

        if (!studentId) {
            console.log('❌ User not found!');
            return;
        }

        // 2. Check Enrollments
        const enrollRes = await client.query("SELECT * FROM enrollments WHERE user_id = $1", [studentId]);
        console.log('Enrollments:', enrollRes.rows.length);

        // 3. Check Exams in Enrolled Courses
        if (enrollRes.rows.length > 0) {
            const courseIds = enrollRes.rows.map(r => r.course_id);
            const examRes = await client.query(`
                SELECT id, title, is_published 
                FROM quizzes 
                WHERE course_id = ANY($1::int[])
            `, [courseIds]);
            console.log('Exams found:', examRes.rows);
        } else {
            console.log('❌ No enrollments found.');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}

checkData();
