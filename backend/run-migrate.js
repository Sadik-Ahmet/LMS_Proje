const dotenv = require('dotenv');
const { execSync } = require('child_process');
const path = require('path');
const { Client } = require('pg');

// Load .env from backend root
dotenv.config({ path: path.join(__dirname, '.env') });

// Construct DATABASE_URL from DB_* env vars
const user = process.env.DB_USER || 'lms_user';
const password = process.env.DB_PASSWORD; // Might be undefined
const host = process.env.DB_HOST || 'localhost';
const port = process.env.DB_PORT || '5432';
const database = process.env.DB_NAME || 'lms_db';

if (!password) {
    console.error('Error: DB_PASSWORD is not set in .env');
    process.exit(1);
}

const databaseUrl = `postgres://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
const maskedUrl = `postgres://${encodeURIComponent(user)}:***@${host}:${port}/${database}`;

console.log(`Target: ${maskedUrl}`);

// Handle SSL
const sslConfig = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false;
const sslParam = process.env.DB_SSL === 'true' ? '?ssl=true&sslmode=no-verify' : '';

const finalUrl = databaseUrl + sslParam; // Append if needed (simplistic)

(async () => {
    const client = new Client({
        connectionString: databaseUrl, // Client handles string, but we can pass object too
        ssl: sslConfig
    });

    try {
        console.log('Testing connection...');
        await client.connect();
        console.log('✅ Connection successful');
        await client.end();

        console.log('Running migrations (redo)...');
        execSync('npx node-pg-migrate redo', {
            stdio: 'inherit',
            env: {
                ...process.env,
                DATABASE_URL: finalUrl // Use URL with SSL param for the tool
            }
        });
    } catch (error) {
        console.log('❌ CONNECTION ERROR:', error.message); // Log to stdout to ensure capture
        // if (error.stack) console.log(error.stack);
        process.exit(1);
    }
})();
