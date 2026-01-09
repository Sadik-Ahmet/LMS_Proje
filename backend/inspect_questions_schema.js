const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password_2025@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        const res = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'exam_questions';
        `);
        console.log("Columns:", res.rows);
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await client.end();
    }
}

run();
