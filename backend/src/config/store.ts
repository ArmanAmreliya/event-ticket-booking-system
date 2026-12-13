import type Database from 'better-sqlite3';
import { Pool, PoolClient } from 'pg';
import { schema } from './schema';
import { initialEvents } from './demo';

export interface Store {
  prepare(sql: string): {
    get(...args: unknown[]): Promise<unknown>;
    all(...args: unknown[]): Promise<unknown[]>;
    run(...args: unknown[]): Promise<{lastInsertRowid: number | bigint}>;
  };
  atomic<T>(work: (db: Store) => Promise<T>): Promise<T>;
}

export function sqliteStore(db: Database.Database): Store {
  let tail = Promise.resolve();
  function enqueue<T>(work: () => T | Promise<T>) {
    const task = tail.then(work);
    tail = task.then(() => {}, () => {});
    return task;
  }
  function wrap(inTransaction: boolean): Store {
    const execute = inTransaction ? async <T>(fn: () => T) => fn() : enqueue;
    return {
      prepare(sql) {
        const stmt = db.prepare(sql);
        return {
          get: (...args) => execute(() => stmt.get(...args)),
          all: (...args) => execute(() => stmt.all(...args)),
          run: (...args) => execute(() => stmt.run(...args)),
        };
      },
      atomic: work => enqueue(async () => {
        db.exec('BEGIN IMMEDIATE');
        try {
          const result = await work(wrap(true));
          db.exec('COMMIT');
          return result;
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      }),
    };
  }
  return wrap(false);
}

export async function postgresStore(connectionString: string): Promise<Store> {
  const pool = new Pool({ connectionString, max: 4, connectionTimeoutMillis: 10000 });
  function wrap(client?: PoolClient): Store {
    return {
      prepare(sql) {
        let index = 0;
        const query = sql.replace(/\?/g, () => '$' + ++index);
        const target = client || pool;
        return {
          get: async (...args) => (await target.query(query + (client ? ' FOR UPDATE' : ''), args)).rows[0],
          all: async (...args) => (await target.query(query, args)).rows,
          run: async (...args) => {
            const insert = /^INSERT/i.test(query);
            const result = await target.query(query + (insert ? ' RETURNING id' : ''), args);
            return { lastInsertRowid: result.rows[0]?.id ?? 0 };
          },
        };
      },
      async atomic(work) {
        const tx = await pool.connect();
        try {
          await tx.query('BEGIN');
          const result = await work(wrap(tx));
          await tx.query('COMMIT');
          return result;
        } catch (err) {
          await tx.query('ROLLBACK');
          throw err;
        } finally {
          tx.release();
        }
      },
    };
  }
  const tx = await pool.connect();
  try {
    await tx.query('BEGIN');
    await tx.query('SELECT pg_advisory_xact_lock(528301)');
    if (!(await tx.query("SELECT to_regclass('public.events') AS existing")).rows[0].existing) {
      await tx.query(schema.replaceAll('INTEGER PRIMARY KEY AUTOINCREMENT', 'SERIAL PRIMARY KEY')
        .replaceAll(' REAL ', ' DOUBLE PRECISION '));
      for (const e of initialEvents()) {
        await tx.query('INSERT INTO events (event_code,name,venue,category,date_time,ticket_price,seats_available,created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
          [e.event_code,e.name,e.venue,e.category,e.date_time,e.ticket_price,e.seats_available,new Date().toISOString()]);
      }
    }
    await tx.query('COMMIT');
  } catch (err) {
    await tx.query('ROLLBACK');
    throw err;
  } finally {
    tx.release();
  }
  return wrap();
}
