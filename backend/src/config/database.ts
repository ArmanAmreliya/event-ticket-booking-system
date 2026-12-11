import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { initializeSchema } from './schema';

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
