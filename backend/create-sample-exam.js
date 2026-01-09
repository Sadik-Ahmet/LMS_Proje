const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const client = new Client({
    connectionString: `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
});

async function createSampleExam() {
    try {
        await client.connect();

        // 1. Get Student
        const userRes = await client.query("SELECT id FROM users WHERE email = 'student@lms.com'");
        if (userRes.rows.length === 0) throw new Error("Student not found!");
        const studentId = userRes.rows[0].id;

        // 2. Get Instructor
        const instrRes = await client.query("SELECT id FROM users WHERE email = 'instructor@lms.com'");
        const instructorId = instrRes.rows[0]?.id || studentId;

        // 3. Create/Get Course
        let courseId;
        const courseRes = await client.query("SELECT id FROM courses WHERE code = 'CS101'");
        if (courseRes.rows.length > 0) {
            courseId = courseRes.rows[0].id;
            console.log('Course CS101 exists.');
        } else {
            const newCourse = await client.query(`
                INSERT INTO courses (code, title, description, instructor_id, level, duration_hours, is_published, is_featured)
                VALUES ('CS101', 'Computer Science 101', 'Intro to CS', $1, 'beginner', 40, true, true)
                RETURNING id
            `, [instructorId]);
            courseId = newCourse.rows[0].id;
            console.log('Created Course CS101.');
        }

        // 4. Enroll Student (Handle potential duplicate error)
        try {
            // Check if enrollment exists
            const enrollCheck = await client.query("SELECT id FROM enrollments WHERE user_id = $1 AND course_id = $2", [studentId, courseId]);
            if (enrollCheck.rows.length === 0) {
                await client.query("INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2)", [studentId, courseId]);
                console.log('Enrolled student in CS101.');
            } else {
                console.log('Student already enrolled.');
            }
        } catch (e) {
            console.log('Enrollment error (ignoring):', e.message);
        }

        // 5. Create Exam
        let quizId;
        const quizRes = await client.query("SELECT id FROM quizzes WHERE title = 'Midterm Exam' AND course_id = $1", [courseId]);
        if (quizRes.rows.length > 0) {
            quizId = quizRes.rows[0].id;
            console.log('Quiz Midterm Exam exists.');
        } else {
            const newQuiz = await client.query(`
                INSERT INTO quizzes (course_id, title, description, is_published, available_from, available_until)
                VALUES ($1, 'Midterm Exam', 'General CS Knowledge', true, NOW() - INTERVAL '1 day', NOW() + INTERVAL '7 days')
                RETURNING id
            `, [courseId]);
            quizId = newQuiz.rows[0].id;
            console.log('Created Quiz Midterm Exam.');
        }

        // 6. Add Questions
        // Check if questions exist
        const qCheck = await client.query("SELECT id FROM questions WHERE quiz_id = $1", [quizId]);
        if (qCheck.rows.length === 0) {
            const q1 = await client.query(`
                INSERT INTO questions (quiz_id, question_text, points, question_type, order_index)
                VALUES ($1, 'What is 2 + 2?', 10, 'multiple_choice', 1) RETURNING id
            `, [quizId]);
            await client.query("INSERT INTO answer_options (question_id, option_text, is_correct) VALUES ($1, '4', true)", [q1.rows[0].id]);
            await client.query("INSERT INTO answer_options (question_id, option_text, is_correct) VALUES ($1, '5', false)", [q1.rows[0].id]);

            const q2 = await client.query(`
                INSERT INTO questions (quiz_id, question_text, points, question_type, order_index)
                VALUES ($1, 'Is Python a compiled language?', 10, 'true_false', 2) RETURNING id
            `, [quizId]);
            await client.query("INSERT INTO answer_options (question_id, option_text, is_correct) VALUES ($1, 'True', false)", [q2.rows[0].id]);
            await client.query("INSERT INTO answer_options (question_id, option_text, is_correct) VALUES ($1, 'False', true)", [q2.rows[0].id]);

            console.log('Added sample questions.');
        } else {
            console.log('Questions already exist.');
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}

createSampleExam();
