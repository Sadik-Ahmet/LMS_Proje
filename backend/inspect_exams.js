const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password_2025@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        const res = await client.query("SELECT * FROM exams");
        console.log("Exams Count:", res.rowCount);
        console.log("Exams Data:", JSON.stringify(res.rows, null, 2));
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await client.end();
    }
}

run();
