const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const client = new Client({
    connectionString: `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
});

const SAMPLE_QUESTIONS = [
    {
        text: 'Aşağıdakilerden hangisi bir web tarayıcısıdır?',
        options: [
            { text: 'Google Chrome', correct: true },
            { text: 'VS Code', correct: false },
            { text: 'Python', correct: false },
            { text: 'Linux', correct: false }
        ]
    },
    {
        text: 'HTML ne anlama gelir?',
        options: [
            { text: 'Hyper Text Markup Language', correct: true },
            { text: 'High Text Made Language', correct: false },
            { text: 'Hyper Links and Text', correct: false },
            { text: 'Home Tool Markup Language', correct: false }
        ]
    },
    {
        text: 'CSS ne için kullanılır?',
        options: [
            { text: 'Veritabanı yönetimi', correct: false },
            { text: 'Sunucu taraflı kodlama', correct: false },
            { text: 'Web sayfası stillendirme', correct: true },
            { text: 'İşletim sistemi yapımı', correct: false }
        ]
    },
    {
        text: 'React hangi şirket tarafından geliştirilmektedir?',
        options: [
            { text: 'Google', correct: false },
            { text: 'Facebook (Meta)', correct: true },
            { text: 'Microsoft', correct: false },
            { text: 'Amazon', correct: false }
        ]
    },
    {
        text: 'JavaScript dosya uzantısı nedir?',
        options: [
            { text: '.java', correct: false },
            { text: '.js', correct: true },
            { text: '.py', correct: false },
            { text: '.html', correct: false }
        ]
    }
];

async function updateQuestions() {
    try {
        await client.connect();

        // 1. Get all quizzes
        const quizzesRes = await client.query("SELECT id, title FROM quizzes");
        console.log(`Found ${quizzesRes.rows.length} quizzes.`);

        for (const quiz of quizzesRes.rows) {
            console.log(`\nUpdating quiz: ${quiz.title}`);

            // 2. Delete existing questions (options cascade delete usually, but checking)
            // Using explicit delete for safety if no cascade
            await client.query("DELETE FROM questions WHERE quiz_id = $1", [quiz.id]);
            console.log("  - Cleared old questions");

            // 3. Add new multiple choice questions
            for (let i = 0; i < SAMPLE_QUESTIONS.length; i++) {
                const q = SAMPLE_QUESTIONS[i];

                // Insert Question
                const qRes = await client.query(`
                    INSERT INTO questions (quiz_id, question_text, points, question_type, order_index)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id
                `, [quiz.id, q.text, 20, 'multiple_choice', i + 1]);

                const qId = qRes.rows[0].id;

                // Insert Options
                for (const opt of q.options) {
                    await client.query(`
                        INSERT INTO answer_options (question_id, option_text, is_correct)
                        VALUES ($1, $2, $3)
                    `, [qId, opt.text, opt.correct]);
                }
            }
            console.log(`  - Added ${SAMPLE_QUESTIONS.length} multiple choice questions`);
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.end();
    }
}

updateQuestions();
