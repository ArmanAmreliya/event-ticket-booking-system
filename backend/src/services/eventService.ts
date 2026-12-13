import type { Store } from '../config/store';
import { AppError } from '../app';
import { Event } from '../types';

export interface CreateEventInput {
  event_code?: string;
  name?: string;
  venue?: string;
  category?: string;
  date_time?: string;
  ticket_price?: number;
  seats_available?: number;
}

export interface UpdateEventInput {
  event_code?: string;
  name?: string;
  venue?: string;
  category?: string;
  date_time?: string;
  ticket_price?: number;
  seats_available?: number;
}

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export class EventService {
  constructor(private readonly db: Store) {}

  /**
   * Creates a new event after validating required fields and unique event_code.
   */
  public async createEvent(input: CreateEventInput): Promise<Event> {
    const eventCode = input.event_code?.trim();
    const name = input.name?.trim();
    const venue = input.venue?.trim();
    const category = input.category?.trim();
    const dateTime = input.date_time?.trim();
    const ticketPrice = Number(input.ticket_price);
    const seatsAvailable = Number(input.seats_available);

    if (!eventCode || !name || !venue || !category || !dateTime) {
      throw new AppError(
        'event_code, name, venue, category, and date_time are required',
        400
      );
    }

    if (Number.isNaN(Date.parse(dateTime))) {
      throw new AppError('Invalid date_time format', 400);
    }

    if (Number.isNaN(ticketPrice) || ticketPrice < 0) {
      throw new AppError('ticket_price must be a non-negative number', 400);
    }

    if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
      throw new AppError('seats_available must be a non-negative whole number', 400);
    }

    const duplicate = await this.db
      .prepare('SELECT id FROM events WHERE event_code = ?')
      .get(eventCode) as { id: number } | undefined;

    if (duplicate) {
      throw new AppError(`Event code '${eventCode}' already exists`, 409);
    }

    const createdAt = new Date().toISOString();
    const result = await this.db
      .prepare(
        `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, seats_available, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable, createdAt);

    return await this.getEventById(Number(result.lastInsertRowid));
  }

  /**
   * Lists all upcoming events ordered by date_time ascending.
   */
  public async listUpcomingEvents(): Promise<Event[]> {
    const nowIso = new Date().toISOString();
    return await this.db
      .prepare('SELECT * FROM events WHERE date_time > ? ORDER BY date_time ASC')
      .all(nowIso) as Event[];
  }

  /**
   * Searches events by name, venue, category, date range, and/or price range.
   */
  public async searchEvents(filters: EventSearchFilters): Promise<Event[]> {
    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (filters.name) {
      conditions.push('LOWER(name) LIKE ?');
      params.push(`%${filters.name.trim().toLowerCase()}%`);
    }
    if (filters.venue) {
      conditions.push('LOWER(venue) LIKE ?');
      params.push(`%${filters.venue.trim().toLowerCase()}%`);
    }
    if (filters.category) {
      conditions.push('LOWER(category) = ?');
      params.push(filters.category.trim().toLowerCase());
    }
    if (filters.startDate) {
      conditions.push('date_time >= ?');
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      conditions.push('date_time <= ?');
      params.push(filters.endDate);
    }
    if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
      conditions.push('ticket_price >= ?');
      params.push(filters.minPrice);
    }
    if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
      conditions.push('ticket_price <= ?');
      params.push(filters.maxPrice);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return await this.db
      .prepare(`SELECT * FROM events ${whereClause} ORDER BY date_time ASC`)
      .all(...params) as Event[];
  }

  /**
   * Updates an existing event's details while enforcing unique event_code.
   */
  public async updateEvent(id: number, input: UpdateEventInput): Promise<Event> {
    const existing = await this.getEventById(id);

    const nextCode = input.event_code !== undefined ? input.event_code.trim() : existing.event_code;
    if (!nextCode) {
      throw new AppError('event_code cannot be empty', 400);
    }

    if (nextCode !== existing.event_code) {
      const duplicate = await this.db
        .prepare('SELECT id FROM events WHERE event_code = ? AND id != ?')
        .get(nextCode, id) as { id: number } | undefined;

      if (duplicate) {
        throw new AppError(`Event code '${nextCode}' already exists`, 409);
      }
    }

    const nextName = input.name !== undefined ? input.name.trim() : existing.name;
    const nextVenue = input.venue !== undefined ? input.venue.trim() : existing.venue;
    const nextCategory = input.category !== undefined ? input.category.trim() : existing.category;
    const nextDateTime = input.date_time !== undefined ? input.date_time.trim() : existing.date_time;
    const nextPrice =
      input.ticket_price !== undefined ? Number(input.ticket_price) : existing.ticket_price;
    const nextSeats =
      input.seats_available !== undefined ? Number(input.seats_available) : existing.seats_available;

    if (!nextName || !nextVenue || !nextCategory || !nextDateTime) {
      throw new AppError('Event fields cannot be empty', 400);
    }
    if (Number.isNaN(nextPrice) || nextPrice < 0) {
      throw new AppError('ticket_price must be a non-negative number', 400);
    }
    if (!Number.isInteger(nextSeats) || nextSeats < 0) {
      throw new AppError('seats_available must be a non-negative whole number', 400);
    }

    await this.db
      .prepare(
        `UPDATE events
         SET event_code = ?, name = ?, venue = ?, category = ?, date_time = ?, ticket_price = ?, seats_available = ?
         WHERE id = ?`
      )
      .run(nextCode, nextName, nextVenue, nextCategory, nextDateTime, nextPrice, nextSeats, id);

    return await this.getEventById(id);
  }

  /**
   * Adds seats to an existing event.
   */
  public async addSeats(id: number, seats: number): Promise<Event> {
    if (!Number.isInteger(seats) || seats <= 0) {
      throw new AppError('seats must be a positive whole number', 400);
    }

    await this.getEventById(id);

    await this.db
      .prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?')
      .run(seats, id);

    return await this.getEventById(id);
  }

  /**
   * Deletes an event by ID.
   */
  public async deleteEvent(id: number): Promise<void> {
    await this.getEventById(id);
    await this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
  }

  public async getEventById(id: number): Promise<Event> {
    const event = await this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as Event | undefined;
    if (!event) {
      throw new AppError('Event not found', 404);
    }
    return event;
  }
}
