import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const dbPath = path.join(dataDir, 'app.db');

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize tables
export function initDB() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      phone TEXT,
      display_name TEXT NOT NULL,
      avatar TEXT DEFAULT 'mascot-cheer',
      xp INTEGER DEFAULT 0,
      streak INTEGER DEFAULT 0,
      hearts INTEGER DEFAULT 5,
      last_streak_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // User Progress table (Lesson completion status)
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      unit_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      score INTEGER DEFAULT 0,
      xp_earned INTEGER DEFAULT 0,
      mistakes INTEGER DEFAULT 0,
      completed_at TEXT DEFAULT (datetime('now')),
      synced_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, lesson_id)
    );
  `);

  // Sync log table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sync_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      device_id TEXT,
      action TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Pre-seed a default test / leaderboard users if table is empty
  const userCount = db.prepare('SELECT count(*) as count FROM users').get().count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, username, phone, display_name, avatar, xp, streak, hearts, last_streak_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedUsers = [
      ['user-thant-001', 'thant_zin', '09971112233', 'သန့်ဇင်ဦး (Thant Zin)', 'mascot-proud', 1450, 14, 5, '2026-08-17'],
      ['user-aye-002', 'aye_myat', '09974445566', 'အေးမြတ်နိုး (Aye Myat)', 'mascot-cheer', 1280, 11, 5, '2026-08-17'],
      ['user-min-003', 'min_khant', '09977778899', 'မင်းခန့်ကျော် (Min Khant)', 'mascot-thinking', 920, 8, 4, '2026-08-16'],
      ['user-su-004', 'su_sandar', '09972223344', 'စုစန္ဒာထွန်း (Su Sandar)', 'mascot-proud', 760, 5, 5, '2026-08-17'],
      ['user-kyaw-005', 'kyaw_zin', '09976667788', 'ကျော်ဇင်ထက် (Kyaw Zin)', 'mascot-cheer', 540, 3, 3, '2026-08-15'],
      ['user-hnin-006', 'hnin_nu', '09979990011', 'နှင်းနုဝေ (Hnin Nu)', 'mascot-thinking', 310, 2, 5, '2026-08-17']
    ];

    for (const u of seedUsers) {
      insertUser.run(...u);
    }
  }

  console.log('✅ SQLite Database initialized successfully at:', dbPath);
}
