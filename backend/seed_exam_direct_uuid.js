const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        console.log("Connected to DB");

        const examData = {
            title: "Comprehensive Programming Exam",
            description: "A sample exam covering multiple question types including coding, short answer, and multiple choice.",
            exam_code: "PROG2024",
            duration_minutes: 90,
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
            // Optional: create course if users table checked, but sticking to existing safest.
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
                text: "What is the output of console.log(typeof null) in JavaScript?",
                type: "multiple_choice",
                options: ["object", "null", "undefined", "string"],
                correctOption: "object",
                points: 5
            },
            {
                text: "Write a function that returns the sum of two numbers.",
                type: "code",
                points: 20
            },
            {
                text: "CSS stands for Cascading Style Sheets.",
                type: "true_false",
                options: ["True", "False"],
                correctOption: "True",
                points: 5
            },
            {
                text: "Explain the difference between let and var.",
                type: "short_answer",
                points: 10
            },
            {
                text: "Order the following from smallest to largest unit of memory.",
                type: "ordering",
                options: ["Bit", "Byte", "Kilobyte", "Megabyte"],
                correctOption: "Bit,Byte,Kilobyte,Megabyte",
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
                q.correctOption || null,
                q.points,
                q.type,
                JSON.stringify(q.options || [])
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
