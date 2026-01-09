const { Client } = require('pg');
const client = new Client({ connectionString: 'postgres://lms_user:lms_password_2025@localhost:5432/lms_db' });

async function run() {
    try {
        await client.connect();
        const res = await client.query("SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'exam_questions_question_type_check'");
        console.log("Constraint Def:", res.rows[0]?.pg_get_constraintdef);
    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
}
run();
