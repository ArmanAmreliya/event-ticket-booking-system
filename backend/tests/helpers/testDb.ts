import fs from 'fs';
import os from 'os';
import path from 'path';
import Database from 'better-sqlite3';
import { createDatabase } from '../../src/config/database';

export interface TestDbContext {
  db: Database.Database;
  dbPath: string;
  cleanup: () => void;
}

/**
 * Creates an isolated file-based SQLite database for a test suite.
 */
export function createTestDb(suiteName: string): TestDbContext {
  const dbPath = path.join(
    os.tmpdir(),
    `etbs-${suiteName}-${Date.now()}-${Math.random().toString(36).slice(2)}.sqlite`
  );
  const db = createDatabase(dbPath);

  const cleanup = () => {
    db.close();
    for (const suffix of ['', '-wal', '-shm']) {
      const target = `${dbPath}${suffix}`;
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
  };

  return { db, dbPath, cleanup };
}
