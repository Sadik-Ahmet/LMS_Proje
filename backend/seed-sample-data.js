const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function seedSampleData() {
    const user = process.env.DB_USER || 'lms_user';
    const password = process.env.DB_PASSWORD;
    const host = process.env.DB_HOST || 'localhost';
    const port = process.env.DB_PORT || '5432';
    const database = process.env.DB_NAME || 'lms_db';

    const databaseUrl = `postgres://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
    const sslConfig = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false;

    const client = new Client({
        connectionString: databaseUrl,
        ssl: sslConfig
    });

    try {
        await client.connect();
        console.log('🔗 Database bağlantısı başarılı');

        const hashPassword = async (pwd) => {
            const salt = await bcrypt.genSalt(10);
            return await bcrypt.hash(pwd, salt);
        };

        // 1. KULLANICILAR
        console.log('\n👥 Kullanıcılar oluşturuluyor...');
        const roles = ['admin', 'instructor', 'student'];
        const roleIds = {};
        for (const role of roles) {
            let roleRes = await client.query("SELECT id FROM roles WHERE name = $1", [role]);
            if (roleRes.rows.length === 0) {
                roleRes = await client.query("INSERT INTO roles (name, display_name) VALUES ($1, $2) RETURNING id", [role, role.charAt(0).toUpperCase() + role.slice(1)]);
            }
            roleIds[role] = roleRes.rows[0].id;
        }

        const users = [
            { firstName: 'System', lastName: 'Admin', email: 'admin@lms.com', password: 'admin', role: 'admin' },
            { firstName: 'Ahmet', lastName: 'Yılmaz', email: 'ahmet.yilmaz@lms.com', password: 'Teacher123!', role: 'instructor' },
            { firstName: 'Ayşe', lastName: 'Demir', email: 'ayse.demir@lms.com', password: 'Teacher123!', role: 'instructor' },
            { firstName: 'Mehmet', lastName: 'Kaya', email: 'mehmet.kaya@lms.com', password: 'Teacher123!', role: 'instructor' },
            { firstName: 'Zeynep', lastName: 'Arslan', email: 'zeynep.arslan@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Can', lastName: 'Öztürk', email: 'can.ozturk@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Elif', lastName: 'Şahin', email: 'elif.sahin@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Burak', lastName: 'Çelik', email: 'burak.celik@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Selin', lastName: 'Yıldız', email: 'selin.yildiz@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Emre', lastName: 'Koç', email: 'emre.koc@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Gamze', lastName: 'Acar', email: 'gamze.acar@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Volkan', lastName: 'Turan', email: 'volkan.turan@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Deniz', lastName: 'Ünal', email: 'deniz.unal@lms.com', password: 'Student123!', role: 'student' },
            { firstName: 'Pınar', lastName: 'Güneş', email: 'pinar.gunes@lms.com', password: 'Student123!', role: 'student' },
            // Demo Accounts
            { firstName: 'Demo', lastName: 'Student', email: 'student@lms.com', password: 'password123', role: 'student' },
            { firstName: 'Demo', lastName: 'Instructor', email: 'instructor@lms.com', password: 'password123', role: 'instructor' }
        ];

        const userIds = {};
        for (const user of users) {
            const check = await client.query('SELECT id FROM users WHERE email = $1', [user.email]);
            if (check.rows.length > 0) {
                userIds[user.email] = check.rows[0].id;
            } else {
                const hash = await hashPassword(user.password);
                const result = await client.query(`
                    INSERT INTO users (first_name, last_name, email, password_hash, role_id, is_active, is_verified)
                    VALUES ($1, $2, $3, $4, $5, true, true)
                    RETURNING id
                `, [user.firstName, user.lastName, user.email, hash, roleIds[user.role]]);
                userIds[user.email] = result.rows[0].id;
            }
        }

        // 2. KURSLAR
        console.log('\n📚 Kurslar oluşturuluyor...');
        const courses = [
            { code: 'WEB101', title: 'Web Programlama Temelleri', description: 'HTML, CSS ve JavaScript', instructor_email: 'ahmet.yilmaz@lms.com', level: 'beginner', duration_hours: 40, is_published: true, is_featured: true },
            { code: 'REACT201', title: 'React ile Modern Web Geliştirme', description: 'React.js framework', instructor_email: 'ahmet.yilmaz@lms.com', level: 'intermediate', duration_hours: 60, is_published: true, is_featured: true },
            { code: 'NODE301', title: 'Node.js Backend Development', description: 'Node.js ve Express', instructor_email: 'ayse.demir@lms.com', level: 'intermediate', duration_hours: 50, is_published: true, is_featured: false },
            { code: 'DB401', title: 'Veritabanı Yönetimi - PostgreSQL', description: 'PostgreSQL tasarımı', instructor_email: 'mehmet.kaya@lms.com', level: 'advanced', duration_hours: 45, is_published: true, is_featured: false },
            { code: 'PYTHON101', title: 'Python Programlama', description: 'Python temelleri', instructor_email: 'ayse.demir@lms.com', level: 'beginner', duration_hours: 35, is_published: true, is_featured: true },
            { code: 'FLUTTER101', title: 'Flutter ile Mobil Uygulama Geliştirme', description: 'Dart ve Flutter', instructor_email: 'mehmet.kaya@lms.com', level: 'beginner', duration_hours: 55, is_published: true, is_featured: true },
            { code: 'DS101', title: 'Python ile Veri Bilimine Giriş', description: 'NumPy, Pandas, Matplotlib', instructor_email: 'ayse.demir@lms.com', level: 'intermediate', duration_hours: 40, is_published: true, is_featured: false }
        ];

        const courseIds = {};
        for (const course of courses) {
            const check = await client.query('SELECT id FROM courses WHERE code = $1', [course.code]);
            if (check.rows.length > 0) {
                courseIds[course.code] = check.rows[0].id;
            } else {
                const result = await client.query(`
                    INSERT INTO courses (code, title, description, instructor_id, level, duration_hours, is_published, is_featured)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                    RETURNING id
                `, [course.code, course.title, course.description, userIds[course.instructor_email], course.level, course.duration_hours, course.is_published, course.is_featured]);
                courseIds[course.code] = result.rows[0].id;
            }
        }

        // 4. SINAV/QUIZ OLUŞTUR
        console.log('\n📝 Quizler oluşturuluyor...');

        // DEFINED QUIZZES
        const quizzes = [
            {
                course: 'WEB101',
                title: 'HTML & CSS Final Sınavı',
                desc: 'Dönem sonu sınavı',
                questions: [
                    { text: 'HTML hangi amaçla kullanılır?', type: 'multiple_choice', points: 10, options: [{ text: 'A', correct: true }, { text: 'B', correct: false }] },
                ]
            },
            {
                course: 'WEB101',
                title: 'Soru Türleri Demo Testi',
                desc: 'Farklı soru tiplerini içeren gösterim sınavı',
                questions: [
                    {
                        text: 'Hangisi bir programlama dilidir?',
                        type: 'multiple_choice',
                        points: 20,
                        options: [
                            { text: 'HTML', correct: false },
                            { text: 'CSS', correct: false },
                            { text: 'Python', correct: true },
                            { text: 'SQL', correct: false }
                        ]
                    },
                    {
                        text: 'React bir framework değil, kütüphanedir.',
                        type: 'multiple_choice',
                        points: 20,
                        options: [
                            { text: 'Doğru', correct: true },
                            { text: 'Yanlış', correct: false }
                        ]
                    },
                    {
                        text: 'HTML\'in açılımı nedir?',
                        type: 'short_answer',
                        points: 30,
                        options: []
                    },
                    {
                        text: 'Ekrana "Merhaba" yazdıran Python kodunu yazınız.',
                        type: 'code_execution',
                        points: 30,
                        options: []
                    }
                ]
            },
            // NEW COMPREHENSIVE QUIZ
            {
                course: 'REACT201',
                title: 'Kapsamlı React Testi (Tüm Tipler)',
                desc: 'Tüm çalışan soru tiplerini içeren detaylı sınav',
                questions: [
                    {
                        text: 'React Hooks kurallarından hangisi doğrudur?',
                        type: 'multiple_choice',
                        points: 10,
                        options: [
                            { text: 'Hooklar sadece class componentlerde kullanılır.', correct: false },
                            { text: 'Hooklar sadece fonksiyon componentlerin en üst seviyesinde çağrılır.', correct: true },
                            { text: 'Hooklar döngüler içinde kullanılabilir.', correct: false },
                            { text: 'Hook isimleri "get" ile başlamalıdır.', correct: false }
                        ]
                    },
                    {
                        text: 'useEffect, component mount olduğunda çalışır.',
                        type: 'true_false', // Trying explicit true_false 
                        points: 10,
                        options: [
                            { text: 'Doğru', correct: true },
                            { text: 'Yanlış', correct: false }
                        ]
                    },
                    {
                        text: 'React State nedir? Kısaca açıklayınız.',
                        type: 'short_answer',
                        points: 20,
                        options: []
                    },
                    {
                        text: 'Bir sayacı arttıran basit bir React fonksiyonel componenti yazınız. (useState kullanarak)',
                        type: 'code_execution',
                        points: 40,
                        options: []
                    },
                    {
                        text: 'React Render Aşamaları',
                        type: 'ordering', // Trying ordering if supported
                        points: 20,
                        options: [
                            { text: 'Render Phase', correct: false }, // correct field misused here just for seeding, logic differs for ordering
                            { text: 'Commit Phase', correct: false },
                            { text: 'Cleanup', correct: false }
                        ]
                    }
                ]
            }
        ];

        // CLEANUP old/specific quizzes to ensure updates
        const titlesToDelete = ['Soru Türleri Demo Testi', 'Kapsamlı React Testi (Tüm Tipler)'];
        for (const t of titlesToDelete) {
            await client.query("DELETE FROM quizzes WHERE title = $1", [t]);
            console.log(`  🗑️  Eski "${t}" silindi.`);
        }

        for (const quizData of quizzes) {
            let quizId;
            const quizCheck = await client.query("SELECT id FROM quizzes WHERE title = $1 AND course_id = $2", [quizData.title, courseIds[quizData.course]]);

            if (quizCheck.rows.length > 0) {
                quizId = quizCheck.rows[0].id;
                console.log(`  ✓ ${quizData.title} zaten mevcut`);
            } else {
                const quiz = await client.query(`
                    INSERT INTO quizzes (course_id, title, description)
                    VALUES ($1, $2, $3)
                    RETURNING id
                `, [courseIds[quizData.course], quizData.title, quizData.desc]);
                quizId = quiz.rows[0].id;
                console.log(`  ✓ ${quizData.title} sınavı oluşturuldu`);

                // Sınav soruları
                let qIndex = 1;
                for (const q of quizData.questions) {

                    // Fallback for types if needed, but trying all requested first
                    const finalType = q.type || 'multiple_choice';

                    const qRes = await client.query(`
                        INSERT INTO questions (quiz_id, question_text, points, question_type, order_index)
                        VALUES ($1, $2, $3, $4, $5)
                        RETURNING id
                    `, [quizId, q.text, q.points, finalType, qIndex++]);

                    const questionId = qRes.rows[0].id;

                    // Seçenekler
                    if (q.options && q.options.length > 0) {
                        let oIndex = 1;
                        for (const opt of q.options) {
                            await client.query(`
                                INSERT INTO answer_options (question_id, option_text, is_correct, order_index)
                                VALUES ($1, $2, $3, $4)
                            `, [questionId, opt.text, opt.correct, oIndex++]);
                        }
                    }
                }
                console.log(`  → ${quizData.questions.length} soru eklendi`);
            }
        }

        console.log('\n✅ İşlem tamamlandı.');

    } catch (error) {
        console.error('❌ Hata:', error);
        throw error;
    } finally {
        await client.end();
    }
}

seedSampleData();
