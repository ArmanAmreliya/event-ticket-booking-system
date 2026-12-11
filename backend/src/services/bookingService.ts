import Database from 'better-sqlite3';
import { AppError } from '../app';
import { Booking, Event } from '../types';

export interface BookingWithEvent extends Booking {
  event_code: string;
  event_name: string;
  venue: string;
  category: string;
  event_date_time: string;
}

export class BookingService {
  constructor(private readonly db: Database.Database) {}

  /**
   * Books tickets for an upcoming event inside an atomic transaction.
   * Validates whole-number ticket count, seat availability, and future event date.
   */
  public bookTickets(userId: number, eventId: number, tickets: number): Booking {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new AppError('Number of tickets must be a whole number of at least 1', 400);
    }

    const executeBooking = this.db.transaction(() => {
      const event = this.db
        .prepare('SELECT * FROM events WHERE id = ?')
        .get(eventId) as Event | undefined;

      if (!event) {
        throw new AppError('Event not found', 404);
      }

      if (new Date(event.date_time).getTime() <= Date.now()) {
        throw new AppError('Cannot book tickets for an event that has already started', 400);
      }

      if (tickets > event.seats_available) {
        throw new AppError('Not enough seats available for this event', 400);
      }

      const totalPrice = Number((event.ticket_price * tickets).toFixed(2));
      const bookingTime = new Date().toISOString();

      this.db
        .prepare('UPDATE events SET seats_available = seats_available - ? WHERE id = ?')
        .run(tickets, eventId);

      const result = this.db
        .prepare(
          `INSERT INTO bookings (user_id, event_id, tickets, total_price, booking_time, status)
           VALUES (?, ?, ?, ?, ?, 'confirmed')`
        )
        .run(userId, eventId, tickets, totalPrice, bookingTime);

      return this.db
        .prepare('SELECT * FROM bookings WHERE id = ?')
        .get(Number(result.lastInsertRowid)) as Booking;
    });

    return executeBooking();
  }

  /**
   * Returns all bookings made by the given user, enriched with event details.
   */
  public getUserBookings(userId: number): BookingWithEvent[] {
    return this.db
      .prepare(
        `SELECT b.*, e.event_code, e.name AS event_name, e.venue, e.category, e.date_time AS event_date_time
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b.user_id = ?
         ORDER BY b.booking_time DESC`
      )
      .all(userId) as BookingWithEvent[];
  }

  /**
   * Cancels a confirmed booking owned by the user before the event starts
   * and restores the booked tickets back to the event's available seats.
   */
  public cancelBooking(userId: number, bookingId: number): Booking {
    const executeCancel = this.db.transaction(() => {
      const booking = this.db
        .prepare('SELECT * FROM bookings WHERE id = ?')
        .get(bookingId) as Booking | undefined;

      if (!booking) {
        throw new AppError('Booking not found', 404);
      }

      if (booking.user_id !== userId) {
        throw new AppError('You are not authorized to cancel this booking', 403);
      }

      if (booking.status === 'cancelled') {
        throw new AppError('Booking has already been cancelled', 400);
      }

      const event = this.db
        .prepare('SELECT date_time FROM events WHERE id = ?')
        .get(booking.event_id) as { date_time: string } | undefined;

      if (event && new Date(event.date_time).getTime() <= Date.now()) {
        throw new AppError('Cannot cancel a booking after the event has started', 400);
      }

      this.db
        .prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?")
        .run(bookingId);

      this.db
        .prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?')
        .run(booking.tickets, booking.event_id);

      return this.db
        .prepare('SELECT * FROM bookings WHERE id = ?')
        .get(bookingId) as Booking;
    });

    return executeCancel();
  }
}
