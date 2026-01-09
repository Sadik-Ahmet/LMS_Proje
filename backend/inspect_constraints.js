const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password_2025@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        const res = await client.query(`
            SELECT conname, pg_get_constraintdef(c.oid)
            FROM pg_constraint c
            JOIN pg_namespace n ON n.oid = c.connamespace
            WHERE conrelid = 'exam_questions'::regclass
        `);
        console.log("Constraints:", res.rows);
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await client.end();
    }
}

run();
