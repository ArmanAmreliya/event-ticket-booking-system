import request from 'supertest';
import { Express } from 'express';
import { createApp } from '../src/app';
import { createTestDb, TestDbContext } from './helpers/testDb';

describe('Events API (/api/events)', () => {
  let ctx: TestDbContext;
  let app: Express;
  let adminToken: string;
  let userToken: string;

  const futureDate = (daysAhead: number) =>
    new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

  const pastDate = (daysAgo: number) =>
    new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    ctx = createTestDb('events');
    app = createApp(ctx.db);

    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'password123',
      role: 'user',
    });
    userToken = userRes.body.token;
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('POST /api/events', () => {
    it('allows admin to create an event', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'CON-001',
          name: 'Rock Concert',
          venue: 'Madison Square Garden',
          category: 'concert',
          date_time: futureDate(10),
          ticket_price: 99.5,
          seats_available: 200,
        });

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        event_code: 'CON-001',
        name: 'Rock Concert',
        venue: 'Madison Square Garden',
        category: 'concert',
        ticket_price: 99.5,
        seats_available: 200,
      });
      expect(res.body.id).toBeDefined();
    });

    it('rejects non-admin user with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          event_code: 'CON-001',
          name: 'Rock Concert',
          venue: 'MSG',
          category: 'concert',
          date_time: futureDate(10),
          ticket_price: 50,
          seats_available: 100,
        });

      expect(res.status).toBe(403);
    });

    it('rejects duplicate event_code with 409', async () => {
      const payload = {
        event_code: 'DUP-001',
        name: 'Tech Conf',
        venue: 'Convention Center',
        category: 'conference',
        date_time: futureDate(5),
        ticket_price: 150,
        seats_available: 100,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Another Conf' });

      expect(res.status).toBe(409);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming events for authenticated users', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'PAST-001',
          name: 'Past Event',
          venue: 'Old Hall',
          category: 'theatre',
          date_time: pastDate(2),
          ticket_price: 40,
          seats_available: 50,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'FUT-001',
          name: 'Future Concert',
          venue: 'Arena',
          category: 'concert',
          date_time: futureDate(7),
          ticket_price: 75,
          seats_available: 150,
        });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].event_code).toBe('FUT-001');
    });

    it('rejects unauthenticated request with 401', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const events = [
        {
          event_code: 'S-1',
          name: 'Jazz Night',
          venue: 'Blue Note',
          category: 'concert',
          date_time: futureDate(3),
          ticket_price: 45,
          seats_available: 80,
        },
        {
          event_code: 'S-2',
          name: 'AI Summit',
          venue: 'Tech Hub',
          category: 'conference',
          date_time: futureDate(15),
          ticket_price: 250,
          seats_available: 300,
        },
        {
          event_code: 'S-3',
          name: 'Championship Finals',
          venue: 'National Stadium',
          category: 'sports',
          date_time: futureDate(8),
          ticket_price: 120,
          seats_available: 500,
        },
      ];

      for (const ev of events) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(ev);
      }
    });

    it('filters events by category and price range', async () => {
      const res = await request(app)
        .get('/api/events/search?category=concert&maxPrice=100')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].event_code).toBe('S-1');
    });

    it('filters events by name and venue', async () => {
      const res = await request(app)
        .get('/api/events/search?name=Summit&venue=Tech')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].event_code).toBe('S-2');
    });

    it('filters events by minPrice and date range', async () => {
      const startDate = futureDate(6);
      const endDate = futureDate(10);
      const res = await request(app)
        .get(`/api/events/search?minPrice=100&startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].event_code).toBe('S-3');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id & POST /api/events/:id/add-seats', () => {
    let eventId: number;

    beforeEach(async () => {
      const createRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'UPD-001',
          name: 'Original Name',
          venue: 'Original Venue',
          category: 'theatre',
          date_time: futureDate(12),
          ticket_price: 60,
          seats_available: 100,
        });
      eventId = createRes.body.id;
    });

    it('updates an event for admin', async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Name', ticket_price: 75 });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
      expect(res.body.ticket_price).toBe(75);
    });

    it('rejects updating event_code to an existing code with 409', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          event_code: 'OTHER-001',
          name: 'Other Event',
          venue: 'Venue',
          category: 'sports',
          date_time: futureDate(14),
          ticket_price: 50,
          seats_available: 50,
        });

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ event_code: 'OTHER-001' });

      expect(res.status).toBe(409);
    });

    it('adds seats to an event for admin', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.seats_available).toBe(150);
    });

    it('deletes an event for admin', async () => {
      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);

      const listRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      expect(listRes.body).toHaveLength(0);
    });

    it('rejects invalid event ID with 400 and non-existent ID with 404', async () => {
      const badIdRes = await request(app)
        .put('/api/events/abc')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test' });
      expect(badIdRes.status).toBe(400);

      const missingRes = await request(app)
        .delete('/api/events/99999')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(missingRes.status).toBe(404);
    });

    it('rejects non-admin users from deleting or adding seats (403)', async () => {
      const addSeatsRes = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 10 });
      expect(addSeatsRes.status).toBe(403);

      const deleteRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(deleteRes.status).toBe(403);
    });

    it('rejects invalid seat count when adding seats (400)', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: -5 });

      expect(res.status).toBe(400);
    });
  });
});
