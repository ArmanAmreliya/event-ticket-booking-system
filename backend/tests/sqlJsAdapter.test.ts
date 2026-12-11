import fs from 'fs';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { createSqlJsDatabase } from '../src/config/sqlJsAdapter';
import { seedInitialEvents } from '../src/config/seed';
import { createApp } from '../src/app';

describe('sqlJsAdapter (Vercel serverless SQLite)', () => {
  const dbPath = path.join(os.tmpdir(), `etbs-sqljs-${Date.now()}.sqlite`);

  afterEach(() => {
    if (fs.existsSync(dbPath)) {
      fs.unlinkSync(dbPath);
    }
  });

  it('initializes schema, seeds events, and handles auth + health endpoints', async () => {
    const db = await createSqlJsDatabase(dbPath);
    seedInitialEvents(db);
    const app = createApp(db);

    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body).toEqual({ status: 'ok' });

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Vercel User',
      email: 'vercel@example.com',
      password: 'password123',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeDefined();

    const events = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(events.status).toBe(200);
    expect(events.body.length).toBe(9);
  });
});
