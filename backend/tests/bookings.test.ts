import request from 'supertest';
import { Express } from 'express';
import { createApp } from '../src/app';
import { createTestDb, TestDbContext } from './helpers/testDb';

describe('Bookings API (/api/events/:id/book & /api/bookings)', () => {
  let ctx: TestDbContext;
  let app: Express;
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let futureEventId: number;
  let pastEventId: number;

  const futureDate = (daysAhead: number) =>
    new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

  const pastDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    ctx = createTestDb('bookings');
    app = createApp(ctx.db);

    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });
    userToken = userRes.body.token;

    const otherRes = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'password123',
    });
    otherUserToken = otherRes.body.token;

    const futureRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        event_code: 'BOOK-001',
        name: 'Symphony Gala',
        venue: 'Grand Hall',
        category: 'concert',
        date_time: futureDate(5),
        ticket_price: 50,
        seats_available: 10,
      });
    futureEventId = futureRes.body.id;

    const pastRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        event_code: 'PAST-BOOK-001',
        name: 'Old Show',
        venue: 'Old Hall',
        category: 'theatre',
        date_time: pastDate(1),
        ticket_price: 30,
        seats_available: 20,
      });
    pastEventId = pastRes.body.id;
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, calculates total_price, and decreases seats_available', async () => {
      const res = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        event_id: futureEventId,
        tickets: 3,
        total_price: 150,
        status: 'confirmed',
      });
      expect(res.body.booking_time).toBeDefined();

      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const updated = eventsRes.body.find((e: { id: number }) => e.id === futureEventId);
      expect(updated.seats_available).toBe(7);
    });

    it('rejects booking more tickets than seats_available without changing seats', async () => {
      const res = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 15 });

      expect(res.status).toBe(400);

      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const unchanged = eventsRes.body.find((e: { id: number }) => e.id === futureEventId);
      expect(unchanged.seats_available).toBe(10);
    });

    it('rejects non-integer or < 1 ticket counts with 400', async () => {
      const zeroRes = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 0 });
      expect(zeroRes.status).toBe(400);

      const decimalRes = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1.5 });
      expect(decimalRes.status).toBe(400);
    });

    it('rejects booking a past event with 400', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('returns only the logged-in user bookings', async () => {
      await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].tickets).toBe(2);
      expect(res.body[0].event_name).toBe('Symphony Gala');
    });

    it('allows the booking owner to cancel and restores seats_available', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 4 });
      const bookingId = bookRes.body.id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');

      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      const restored = eventsRes.body.find((e: { id: number }) => e.id === futureEventId);
      expect(restored.seats_available).toBe(10);
    });

    it('prevents cancelling another user booking (403) and double cancellation (400)', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });
      const bookingId = bookRes.body.id;

      const forbiddenRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(forbiddenRes.status).toBe(403);

      await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      const doubleCancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(doubleCancelRes.status).toBe(400);
    });

    it('rejects unauthenticated access to /api/bookings/me with 401', async () => {
      const res = await request(app).get('/api/bookings/me');
      expect(res.status).toBe(401);
    });

    it('returns 404 when booking a non-existent event or cancelling missing booking', async () => {
      const bookMissing = await request(app)
        .post('/api/events/99999/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      expect(bookMissing.status).toBe(404);

      const cancelMissing = await request(app)
        .post('/api/bookings/99999/cancel')
        .set('Authorization', `Bearer ${userToken}`);
      expect(cancelMissing.status).toBe(404);
    });

    it('rejects cancelling a booking after the event has already started', async () => {
      // Arrange: book a future event, then simulate the event date passing
      const bookRes = await request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });
      const bookingId = bookRes.body.id;

      ctx.db
        .prepare('UPDATE events SET date_time = ? WHERE id = ?')
        .run(pastDate(1), futureEventId);

      // Act: try to cancel after event start time
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      // Assert: rejected with 400
      expect(cancelRes.status).toBe(400);
    });
  });
});
