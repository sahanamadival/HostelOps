const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'hostel.db'));
db.pragma('journal_mode = WAL');

// --- Tables Initialization ---
const initDb = () => {
    // Users Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'STUDENT',
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `).run();

    // Complaints Table
    db.prepare(`
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            priority TEXT NOT NULL,
            status TEXT DEFAULT 'OPEN',
            studentId INTEGER NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (studentId) REFERENCES users(id)
        )
    `).run();
};

initDb();

module.exports = db;
