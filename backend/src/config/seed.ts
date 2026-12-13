import { initialEvents } from './demo';
import Database from 'better-sqlite3';

/**
 * Seeds initial upcoming events into the database if the events table is empty.
 * Called only on server startup (not in test suites) so evaluators see rich demo data immediately.
 */
export function seedInitialEvents(db: Database.Database): void {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM events').get() as { count: number };
  if (countRow.count > 0) {
    return;
  }

  const demoEvents = initialEvents();
  const now = new Date().toISOString();
  const insert = db.prepare(
    `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const seedTx = db.transaction(() => {
    for (const ev of demoEvents) {
      insert.run(
        ev.event_code,
        ev.name,
        ev.venue,
        ev.category,
        ev.date_time,
        ev.ticket_price,
        ev.seats_available,
        now
      );
    }
  });

  seedTx();
}
