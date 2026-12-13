import { Store, sqliteStore } from './config/store';
import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { AuthService } from './services/authService';
import { EventService } from './services/eventService';
import { BookingService } from './services/bookingService';
import { createAuthRouter } from './routes/authRoutes';
import { createEventRouter } from './routes/eventRoutes';
import { createBookingRouter } from './routes/bookingRoutes';

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

/**
 * Builds and configures the Express application with all middleware and routes.
 * Accepting a Database instance enables dependency injection for clean testing.
 */
export function createApp(source: Database.Database | Store): Express {
  const db = 'atomic' in source ? source : sqliteStore(source);
  const app = express();

  app.use(cors());
  app.use(express.json());

  const authService = new AuthService(db);
  const eventService = new EventService(db);
  const bookingService = new BookingService(db);

  app.get('/api/health', async (_req: Request, res: Response) => {
    await db.prepare('SELECT 1').get();
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/auth', createAuthRouter(authService));
  app.use('/api/events', createEventRouter(eventService, bookingService));
  app.use('/api/bookings', createBookingRouter(bookingService));

  // Unknown API endpoint handler
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Global error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }

    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ error: 'Invalid JSON request body' });
      return;
    }

    console.error('[API Error]', err);
    res.status(500).json({ error: 'Internal server error. Please try again later.' });
  });

  return app;
}
