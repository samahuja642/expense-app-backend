const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'budget.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    color TEXT NOT NULL
  );



  CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    category_id TEXT NOT NULL,
    amount REAL NOT NULL,
    description TEXT,
    date TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`);

// Seed users
const users = [
  { id: 'user-1', name: 'Alice' },
  { id: 'user-2', name: 'Bob' },
  { id: 'user-3', name: 'Charlie' },
];

const categories = [
  { id: 'cat-1', name: 'Food & Dining', color: '#FF6384' },
  { id: 'cat-2', name: 'Transport', color: '#36A2EB' },
  { id: 'cat-3', name: 'Housing', color: '#FFCE56' },
  { id: 'cat-4', name: 'Entertainment', color: '#4BC0C0' },
  { id: 'cat-5', name: 'Health', color: '#9966FF' },
  { id: 'cat-6', name: 'Other', color: '#FF9F40' },
];

const insertUser = db.prepare(`INSERT OR IGNORE INTO users (id, name) VALUES (?, ?)`);
const insertCategory = db.prepare(`INSERT OR IGNORE INTO categories (id, name, color) VALUES (?, ?, ?)`);

for (const u of users) insertUser.run(u.id, u.name);
for (const c of categories) insertCategory.run(c.id, c.name, c.color);

module.exports = db;
