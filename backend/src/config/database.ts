import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

/**
 * Initializes and returns a SQLite database connection with the required schema.
 * Ensures the parent directory exists before opening the database file.
 */
export function createDatabase(dbPath?: string): Database.Database {
  const defaultPath = process.env.VERCEL
    ? '/tmp/database.sqlite'
    : path.join(__dirname, '../../data/database.sqlite');

  const resolvedPath = path.resolve(dbPath || process.env.DB_PATH || defaultPath);

  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(resolvedPath);
  try {
    db.pragma('journal_mode = WAL');
  } catch {
    // Fallback cleanly if WAL mode is unsupported on the host filesystem
  }
  db.pragma('foreign_keys = ON');

  initializeSchema(db);
  return db;
}

function initializeSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      venue TEXT NOT NULL,
      category TEXT NOT NULL,
      date_time TEXT NOT NULL,
      ticket_price REAL NOT NULL CHECK (ticket_price >= 0),
      seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      tickets INTEGER NOT NULL CHECK (tickets >= 1),
      total_price REAL NOT NULL CHECK (total_price >= 0),
      booking_time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    );
  `);
}
