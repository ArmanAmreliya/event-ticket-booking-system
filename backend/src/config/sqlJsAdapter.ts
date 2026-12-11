import fs from 'fs';
import path from 'path';
import initSqlJs, { SqlValue } from 'sql.js';
import type Database from 'better-sqlite3';
import { initializeSchema } from './schema';

/**
 * Creates a synchronous Database-compatible wrapper backed by sql.js (WebAssembly SQLite).
 * Requires zero native C++ binaries, making it reliable on Vercel serverless.
 */
export async function createSqlJsDatabase(
  dbPath = '/tmp/database.sqlite'
): Promise<Database.Database> {
  const wasmPath = require.resolve('sql.js/dist/sql-wasm.wasm');
  const wasmBinary = fs.readFileSync(wasmPath);
  const SQL = await initSqlJs({
    wasmBinary: wasmBinary.buffer.slice(
      wasmBinary.byteOffset,
      wasmBinary.byteOffset + wasmBinary.byteLength
    ),
  });

  const resolvedPath = path.resolve(dbPath);
  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const existingData = fs.existsSync(resolvedPath) ? fs.readFileSync(resolvedPath) : undefined;
  const sqlDb = existingData ? new SQL.Database(existingData) : new SQL.Database();

  const persist = () => {
    const exported = sqlDb.export();
    fs.writeFileSync(resolvedPath, Buffer.from(exported));
  };

  let inTransaction = false;

  const adapter = {
    pragma(str: string) {
      if (str.toLowerCase().includes('foreign_keys')) {
        sqlDb.run('PRAGMA foreign_keys = ON;');
      }
      return [];
    },
    exec(sql: string) {
      sqlDb.exec(sql);
      if (!inTransaction) persist();
      return adapter;
    },
    prepare(sql: string) {
      return {
        get(...params: SqlValue[]) {
          const stmt = sqlDb.prepare(sql);
          try {
            stmt.bind(params);
            if (stmt.step()) {
              return stmt.getAsObject();
            }
            return undefined;
          } finally {
            stmt.free();
          }
        },
        all(...params: SqlValue[]) {
          const stmt = sqlDb.prepare(sql);
          const rows: Record<string, SqlValue>[] = [];
          try {
            stmt.bind(params);
            while (stmt.step()) {
              rows.push(stmt.getAsObject());
            }
            return rows;
          } finally {
            stmt.free();
          }
        },
        run(...params: SqlValue[]) {
          sqlDb.run(sql, params);
          const row = sqlDb.exec('SELECT last_insert_rowid() AS id, changes() AS changes');
          const lastInsertRowid = Number(row[0]?.values[0]?.[0] ?? 0);
          const changes = Number(row[0]?.values[0]?.[1] ?? 0);
          if (!inTransaction) persist();
          return { lastInsertRowid, changes };
        },
      };
    },
    transaction<T extends (...args: unknown[]) => unknown>(fn: T): T {
      return ((...args: unknown[]) => {
        const wasInTx = inTransaction;
        if (!wasInTx) {
          sqlDb.run('BEGIN TRANSACTION;');
          inTransaction = true;
        }
        try {
          const result = fn(...args);
          if (!wasInTx) {
            sqlDb.run('COMMIT;');
            inTransaction = false;
            persist();
          }
          return result;
        } catch (err) {
          if (!wasInTx) {
            try {
              sqlDb.run('ROLLBACK;');
            } catch {
              // ignore rollback errors
            }
            inTransaction = false;
          }
          throw err;
        }
      }) as T;
    },
    close() {
      persist();
      sqlDb.close();
    },
  };

  adapter.pragma('foreign_keys = ON');
  initializeSchema(adapter);
  return adapter as unknown as Database.Database;
}
