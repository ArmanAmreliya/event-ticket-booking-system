import request from 'supertest';
import { Express } from 'express';
import { createApp } from '../src/app';
import { createTestDb, TestDbContext } from './helpers/testDb';

/**
 * Simple starter test suite for API health and error handling.
 * Great reference template for writing new backend tests.
 */
describe('Health & Error Handling (/api)', () => {
  let ctx: TestDbContext;
  let app: Express;

  beforeEach(() => {
    ctx = createTestDb('health');
    app = createApp(ctx.db);
  });

  afterEach(() => {
    ctx.cleanup();
  });

  it('returns 200 ok from GET /api/health', async () => {
    // Arrange: app is ready from beforeEach

    // Act: request health endpoint
    const res = await request(app).get('/api/health');

    // Assert: status is 200 and body is { status: 'ok' }
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns 404 JSON for an unknown API route', async () => {
    // Act: call a route that does not exist
    const res = await request(app).get('/api/does-not-exist');

    // Assert: API returns JSON error instead of HTML
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('API endpoint not found');
  });

  it('returns 400 JSON when request body has invalid JSON', async () => {
    // Act: send broken JSON string
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken');

    // Assert: returns 400 with a clear error message
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid JSON request body');
  });
});
