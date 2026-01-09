const { Client } = require('pg');

const client = new Client({
    connectionString: "postgres://lms_user:lms_password_2025@localhost:5432/lms_db"
});

async function run() {
    try {
        await client.connect();
        console.log("Connected to DB");

        // 1. Add missing columns if they don't exist
        console.log("Adding missing columns...");
        await client.query(`
            ALTER TABLE exams 
            ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
            ADD COLUMN IF NOT EXISTS start_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            ADD COLUMN IF NOT EXISTS end_date TIMESTAMP WITH TIME ZONE,
            ADD COLUMN IF NOT EXISTS duration_minutes INTEGER DEFAULT 60;
        `);
        console.log("Columns added/verified.");

        // 1.1 Recreate exam_questions table to ensure clean state and avoid constraint issues
        console.log("Recreating exam_questions table...");

        await client.query("DROP TABLE IF EXISTS exam_questions CASCADE");

        await client.query(`
            CREATE TABLE exam_questions (
                id SERIAL PRIMARY KEY,
                exam_id INTEGER REFERENCES exams(id) ON DELETE CASCADE,
                question_number INTEGER NOT NULL,
                question_text TEXT NOT NULL,
                correct_option VARCHAR(255),
                points INTEGER DEFAULT 10,
                question_type VARCHAR(50) DEFAULT 'multiple_choice',
                options JSONB DEFAULT '[]'::jsonb,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            )
        `);



        // 2. Insert 2 Example Exams
        console.log("Seeding example exams...");

        // Exam 1: Mathematics
        // First delete existing to clear questions too
        await client.query("DELETE FROM exams WHERE exam_code = 'MAT101-VIZE-2025'");

        const exam1Res = await client.query(`
            INSERT INTO exams (course_id, title, description, exam_code, duration_minutes, is_active, start_date)
            VALUES (1, 'Matematik Vize Sınavı', 'Güz dönemi matematik vize sınavı. Hesap makinesi serbest.', 'MAT101-VIZE-2025', 90, true, NOW())
            RETURNING id
        `);
        const exam1Id = exam1Res.rows[0].id;

        // Exam 1 Questions
        const questions1 = [
            { q: '2x + 5 = 15 ise x kaçtır?', opts: ['2', '3', '4', '5'], ans: '5', w: 20 },
            { q: 'Hangi sayı asaldır?', opts: ['9', '15', '19', '21'], ans: '19', w: 20 },
            { q: 'Bir üçgenin iç açıları toplamı nedir?', opts: ['90', '180', '270', '360'], ans: '180', w: 20 },
            { q: '5! (faktöriyel) kaçtır?', opts: ['20', '60', '120', '100'], ans: '120', w: 20 },
            { q: 'Karekök 144 kaçtır?', opts: ['10', '11', '12', '13'], ans: '12', w: 20 },
        ];

        for (let i = 0; i < questions1.length; i++) {
            await client.query(`
                INSERT INTO exam_questions (exam_id, question_number, question_text, correct_option, points, options)
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [exam1Id, i + 1, questions1[i].q, questions1[i].ans, questions1[i].w, JSON.stringify(questions1[i].opts)]);
        }

        // Exam 2: History
        await client.query("DELETE FROM exams WHERE exam_code = 'HIST101-GENEL-2025'");

        const exam2Res = await client.query(`
            INSERT INTO exams (course_id, title, description, exam_code, duration_minutes, is_active, start_date)
            VALUES (1, 'Tarih Genel Sınavı', 'Yakın tarih genel değerlendirme sınavı.', 'HIST101-GENEL-2025', 45, true, NOW())
            RETURNING id
        `);
        const exam2Id = exam2Res.rows[0].id;

        // Exam 2 Questions
        const questions2 = [
            { q: 'Türkiye Cumhuriyeti kaç yılında kuruldu?', opts: ['1920', '1923', '1881', '1938'], ans: '1923', w: 25 },
            { q: 'İstanbul kaç yılında fethedildi?', opts: ['1071', '1299', '1453', '1923'], ans: '1453', w: 25 },
            { q: 'İlk Cumhurbaşkanı kimdir?', opts: ['İsmet İnönü', 'Mustafa Kemal Atatürk', 'Celal Bayar', 'Adnan Menderes'], ans: 'Mustafa Kemal Atatürk', w: 25 },
            { q: 'Malazgirt savaşı ne zaman yapıldı?', opts: ['1071', '1453', '1299', '1919'], ans: '1071', w: 25 },
        ];

        for (let i = 0; i < questions2.length; i++) {
            await client.query(`
                INSERT INTO exam_questions (exam_id, question_number, question_text, correct_option, points, options)
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [exam2Id, i + 1, questions2[i].q, questions2[i].ans, questions2[i].w, JSON.stringify(questions2[i].opts)]);
        }

        console.log("Seeding complete. Created 2 exams.");

    } catch (e) {
        console.error("Error:", e);
    } finally {
        await client.end();
    }
}

run();
