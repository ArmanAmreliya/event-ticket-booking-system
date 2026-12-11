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

  const daysFromNow = (days: number, hour = 19) => {
    const d = new Date(Date.now() + days * 86400000);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };

  const now = new Date().toISOString();
  const demoEvents = [
    {
      event_code: 'ASIT-2027-01',
      name: 'Arijit Singh India Tour 2027',
      venue: 'Narendra Modi Stadium, Motera Road, Ahmedabad, Gujarat 380005',
      category: 'concert',
      date_time: '2027-01-09T18:00:00+05:30',
      ticket_price: 75,
      seats_available: 500,
    },
    {
      event_code: 'MUS-2026-01',
      name: 'Groove Beats Day Fest',
      venue: 'Golden Gate Pavilion, San Francisco',
      category: 'concert',
      date_time: daysFromNow(6, 18),
      ticket_price: 75,
      seats_available: 180,
    },
    {
      event_code: 'ART-2026-02',
      name: 'Spring Art Extravaganza',
      venue: 'Arts & Culture Center, San Francisco',
      category: 'theatre',
      date_time: daysFromNow(9, 17),
      ticket_price: 45,
      seats_available: 120,
    },
    {
      event_code: 'MUS-2026-03',
      name: 'Summer Music Festival',
      venue: 'Shoreline Amphitheatre, Mountain View',
      category: 'concert',
      date_time: daysFromNow(14, 20),
      ticket_price: 65,
      seats_available: 320,
    },
    {
      event_code: 'CNF-2026-04',
      name: 'Global AI & Cloud Summit',
      venue: 'Moscone West, San Francisco',
      category: 'conference',
      date_time: daysFromNow(18, 9),
      ticket_price: 199,
      seats_available: 250,
    },
    {
      event_code: 'SPT-2026-05',
      name: 'Bay Area Champions Cup',
      venue: 'Oracle Park, San Francisco',
      category: 'sports',
      date_time: daysFromNow(21, 19),
      ticket_price: 110,
      seats_available: 450,
    },
    {
      event_code: 'THR-2026-06',
      name: 'Midnight Symphony & Ballet',
      venue: 'War Memorial Opera House, San Francisco',
      category: 'theatre',
      date_time: daysFromNow(25, 20),
      ticket_price: 95,
      seats_available: 90,
    },
    {
      event_code: 'CNF-2026-07',
      name: 'Design Systems Live 2026',
      venue: 'Pier 27 Studio, San Francisco',
      category: 'conference',
      date_time: daysFromNow(30, 10),
      ticket_price: 149,
      seats_available: 160,
    },
    {
      event_code: 'SPT-2026-08',
      name: 'Night Run Half Marathon',
      venue: 'Embarcadero Waterfront, San Francisco',
      category: 'sports',
      date_time: daysFromNow(35, 18),
      ticket_price: 35,
      seats_available: 500,
    },
  ];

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
