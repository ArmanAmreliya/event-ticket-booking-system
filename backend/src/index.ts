import type { Express, Request, Response } from 'express';
import { createSqlJsDatabase } from './config/sqlJsAdapter';
import { seedInitialEvents } from './config/seed';
import { createApp } from './app';

let appPromise: Promise<Express> | null = null;

function getApp(): Promise<Express> {
  if (!appPromise) {
    appPromise = (async () => {
      const db = await createSqlJsDatabase('/tmp/database.sqlite');
      seedInitialEvents(db);
      return createApp(db);
    })();
  }
  return appPromise;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const app = await getApp();
  app(req, res);
}
