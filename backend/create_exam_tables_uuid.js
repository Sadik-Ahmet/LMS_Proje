const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        console.log("Connected to DB");

        // Drop tables if exist (to fix type mismatch)
        console.log("Dropping existing exams tables...");
        await client.query("DROP TABLE IF EXISTS exam_questions");
        await client.query("DROP TABLE IF EXISTS exams");

        // Create exams table
        console.log("Creating exams table (UUID)...");
        await client.query(`
            CREATE TABLE exams (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                course_id UUID NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                exam_code VARCHAR(50) NOT NULL UNIQUE,
                duration_minutes INTEGER DEFAULT 60,
                is_active BOOLEAN DEFAULT TRUE,
                start_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                end_date TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Create exam_questions table
        console.log("Creating exam_questions table (UUID)...");
        await client.query(`
            CREATE TABLE exam_questions (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
                question_number INTEGER NOT NULL,
                question_text TEXT NOT NULL,
                correct_option VARCHAR(255),
                points INTEGER DEFAULT 10,
                question_type VARCHAR(50) DEFAULT 'multiple_choice',
                options JSONB DEFAULT '[]'::jsonb,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log("Schema creation complete.");
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await client.end();
    }
}

run();
