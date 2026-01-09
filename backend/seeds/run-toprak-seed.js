// Seed TOPRAK YKS Template Script
// Run with: node seeds/run-toprak-seed.js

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

async function seedToprakTemplate() {
    try {
        console.log('🔄 Seeding TOPRAK YKS template...');

        // Check if template already exists
        const existingCheck = await pool.query(
            "SELECT id FROM omr_templates WHERE name = 'TOPRAK YKS TYT Formu'"
        );

        if (existingCheck.rows.length > 0) {
            console.log('⚠️ TOPRAK YKS template already exists. Skipping...');
            const template = existingCheck.rows[0];
            console.log(`📋 Existing Template ID: ${template.id}`);
            return;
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
        }

    } catch (error) {
        console.error('❌ Error seeding template:', error.message);
    } finally {
        await pool.end();
    }
}

seedToprakTemplate();
