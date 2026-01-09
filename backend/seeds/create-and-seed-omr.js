// Create OMR Tables and Seed TOPRAK Template
// Run with: node seeds/create-and-seed-omr.js

require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'lms_db',
    user: process.env.DB_USER || 'lms_user',
    password: process.env.DB_PASSWORD || 'lms_password',
});

async function createOMRTables() {
    const client = await pool.connect();

    try {
        console.log('🔄 Creating OMR tables if not exist...');

        // Create omr_templates table
        await client.query(`
            CREATE TABLE IF NOT EXISTS omr_templates (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(255) NOT NULL,
                description TEXT,
                total_questions INTEGER NOT NULL,
                answers_per_question INTEGER NOT NULL DEFAULT 5,
                template_config JSONB NOT NULL,
                created_by UUID REFERENCES users(id) ON DELETE SET NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ omr_templates table ready');

        // Create omr_scans table
        await client.query(`
            CREATE TABLE IF NOT EXISTS omr_scans (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                template_id UUID REFERENCES omr_templates(id) ON DELETE SET NULL,
                quiz_id UUID REFERENCES quizzes(id) ON DELETE SET NULL,
                original_image_url TEXT NOT NULL,
                processed_image_url TEXT,
                detected_answers JSONB NOT NULL DEFAULT '{}',
                confidence_scores JSONB DEFAULT '{}',
                scan_status VARCHAR(50) DEFAULT 'pending',
                validation_overrides JSONB DEFAULT '{}',
                processing_time_ms INTEGER,
                error_message TEXT,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('✅ omr_scans table ready');

        // Create indexes if not exist
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_omr_scans_user_id ON omr_scans(user_id);
            CREATE INDEX IF NOT EXISTS idx_omr_scans_quiz_id ON omr_scans(quiz_id);
            CREATE INDEX IF NOT EXISTS idx_omr_scans_status ON omr_scans(scan_status);
            CREATE INDEX IF NOT EXISTS idx_omr_templates_created_by ON omr_templates(created_by);
        `);
        console.log('✅ Indexes created');

    } finally {
        client.release();
    }
}

async function seedToprakTemplate() {
    try {
        console.log('🔄 Seeding TOPRAK YKS template...');

        // Check if template already exists
        const existingCheck = await pool.query(
            "SELECT id FROM omr_templates WHERE name = 'TOPRAK YKS TYT Formu'"
        );

        if (existingCheck.rows.length > 0) {
            console.log('⚠️ TOPRAK YKS template already exists.');
            const template = existingCheck.rows[0];
            console.log(`📋 Existing Template ID: ${template.id}`);
            return template.id;
        }

        // Read and execute the SQL file
        const sqlPath = path.join(__dirname, 'toprak-yks-template.sql');
        const sql = fs.readFileSync(sqlPath, 'utf-8');

        await pool.query(sql);

        console.log('✅ TOPRAK YKS template seeded successfully!');

        // Verify insertion
        const verifyResult = await pool.query(
            "SELECT id, name, total_questions FROM omr_templates WHERE name = 'TOPRAK YKS TYT Formu'"
        );

        if (verifyResult.rows.length > 0) {
            const template = verifyResult.rows[0];
            console.log(`📋 Template ID: ${template.id}`);
            console.log(`📋 Name: ${template.name}`);
            console.log(`📋 Total Questions: ${template.total_questions}`);
            return template.id;
        }

    } catch (error) {
        console.error('❌ Error seeding template:', error.message);
    }
}

async function main() {
    try {
        await createOMRTables();
        await seedToprakTemplate();

        // Show all templates
        const result = await pool.query('SELECT id, name, total_questions FROM omr_templates');
        console.log('\n📋 All OMR Templates:');
        result.rows.forEach(t => console.log(`  - ${t.name} (${t.total_questions} questions)`));

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await pool.end();
    }
}

main();
