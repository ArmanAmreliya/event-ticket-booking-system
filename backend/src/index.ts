import express, { type Express } from 'express';
import { postgresStore } from './config/store';
import { createApp } from './app';

let appPromise: Promise<Express> | null = null;

function getApp(): Promise<Express> {
  if (!appPromise) {
    appPromise = (async () => {
      if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) throw new Error('Missing production configuration');
      const db = await postgresStore(process.env.DATABASE_URL.trim());
      return createApp(db);
    })();
  }
  return appPromise;
}

const server = express();
server.use(async (req, res) => {
  try {
    const app = await getApp();
    app(req, res);
  } catch (err) {
    appPromise = null;
    console.error('[Vercel Handler Error]', err);
    res.status(500).json({
      error: 'Backend initialization failed',
    });
  }
});

export default server;
