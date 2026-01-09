import sqlite3 from 'sqlite3';
import { app } from 'electron';
import path from 'path';

const dbPath = path.join(app.getPath('userData'), 'lms_offline.db');
const db = new sqlite3.Database(dbPath);

export const initDatabase = () => {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Offline Users
            db.run(`CREATE TABLE IF NOT EXISTS offline_users (
                id INTEGER PRIMARY KEY,
                server_id INTEGER UNIQUE,
                email TEXT,
                full_name TEXT,
                role TEXT,
                token TEXT
            )`);

            // Offline Courses
            db.run(`CREATE TABLE IF NOT EXISTS offline_courses (
                id INTEGER PRIMARY KEY,
                server_id INTEGER UNIQUE,
                code TEXT,
                title TEXT,
                description TEXT,
                offline_path TEXT -- Path to downloaded assets
            )`);

            // Offline Lessons
            db.run(`CREATE TABLE IF NOT EXISTS offline_lessons (
                id INTEGER PRIMARY KEY,
                server_id INTEGER UNIQUE,
                course_id INTEGER,
                title TEXT,
                content_type TEXT,
                local_path TEXT, -- Path to video/pdf file
                FOREIGN KEY(course_id) REFERENCES offline_courses(server_id)
            )`, (err) => {
                if (err) reject(err);
                else resolve(true);
            });
        });
    });
};

export const saveOfflineUser = (user: any, token: string) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(`INSERT OR REPLACE INTO offline_users (server_id, email, full_name, role, token) VALUES (?, ?, ?, ?, ?)`);
        stmt.run(user.id, user.email, `${user.first_name} ${user.last_name}`, user.role, token, (err: any) => {
            if (err) reject(err);
            else resolve(true);
        });
        stmt.finalize();
    });
};

export const getOfflineUser = () => {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM offline_users LIMIT 1', (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};
