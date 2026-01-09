const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const client = new Client({
    connectionString: `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
});

async function activateAll() {
    try {
        await client.connect();

        console.log('Activating all quizzes...');

        const res = await client.query(`
            UPDATE quizzes 
            SET is_published = true,
                available_from = NOW() - INTERVAL '1 day',
                available_until = NOW() + INTERVAL '30 days'
            RETURNING id, title, is_published;
        `);

        console.log(`Updated ${res.rowCount} exams:`);
        res.rows.forEach(r => {
            console.log(`- ${r.title}: Active`);
        });

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await client.end();
    }
}

activateAll();
