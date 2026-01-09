const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        console.log("Connected to DB");

        const checkType = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'exam_questions' AND column_name = 'question_type'");
        if (checkType.rows.length === 0) {
            console.log("Adding question_type column...");
            await client.query("ALTER TABLE exam_questions ADD COLUMN question_type VARCHAR(50) DEFAULT 'multiple_choice'");
        } else {
            console.log("question_type column already exists.");
        }

        const checkOptions = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'exam_questions' AND column_name = 'options'");
        if (checkOptions.rows.length === 0) {
            console.log("Adding options column...");
            await client.query("ALTER TABLE exam_questions ADD COLUMN options JSONB DEFAULT '[]'::jsonb");
        } else {
            console.log("options column already exists.");
        }

        // Clean up any bad data if needed or just finish
        console.log("Schema update complete.");
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await client.end();
    }
}

run();
