const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        console.log("Connected to DB");

        const examData = {
            title: "General Knowledge Quiz",
            description: "A multiple-choice only exam to test general knowledge.",
            exam_code: "GK2024",
            duration_minutes: 45,
            is_active: true
        };

        // Get a valid course ID
        const courseRes = await client.query('SELECT id FROM courses LIMIT 1');
        let courseId;
        if (courseRes.rows.length > 0) {
            courseId = courseRes.rows[0].id;
            console.log(`Using existing course ID: ${courseId}`);
        } else {
            console.log("No courses found. Cannot seed exam without a course.");
            return;
        }

        console.log("Inserting exam...");
        const insertExam = await client.query(`
            INSERT INTO exams (course_id, title, description, exam_code, duration_minutes, is_active)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id
        `, [courseId, examData.title, examData.description, examData.exam_code, examData.duration_minutes, examData.is_active]);

        const examId = insertExam.rows[0].id;
        console.log(`Exam created with ID: ${examId}`);

        const questions = [
            {
                text: "What is the capital of France?",
                type: "multiple_choice",
                options: ["London", "Berlin", "Paris", "Madrid"],
                correctOption: "Paris",
                points: 10
            },
            {
                text: "Which planet is known as the Red Planet?",
                type: "multiple_choice",
                options: ["Venus", "Mars", "Jupiter", "Saturn"],
                correctOption: "Mars",
                points: 10
            },
            {
                text: "What is the largest mammal in the world?",
                type: "multiple_choice",
                options: ["African Elephant", "Blue Whale", "Giraffe", "Hippopotamus"],
                correctOption: "Blue Whale",
                points: 10
            },
            {
                text: "Who wrote 'Romeo and Juliet'?",
                type: "multiple_choice",
                options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
                correctOption: "William Shakespeare",
                points: 10
            },
            {
                text: "What is the chemical symbol for Gold?",
                type: "multiple_choice",
                options: ["Ag", "Au", "Fe", "Cu"],
                correctOption: "Au",
                points: 10
            }
        ];

        console.log("Inserting questions...");
        for (const [index, q] of questions.entries()) {
            await client.query(`
                INSERT INTO exam_questions (exam_id, question_number, question_text, correct_option, points, question_type, options)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [
                examId,
                index + 1,
                q.text,
                q.correctOption,
                q.points,
                q.type,
                JSON.stringify(q.options)
            ]);
        }

        console.log("Seeding complete!");

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await client.end();
    }
}

run();
