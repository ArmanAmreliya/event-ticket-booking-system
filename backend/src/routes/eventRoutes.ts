import { Router, Request, Response, NextFunction } from 'express';
import { EventService } from '../services/eventService';
import { BookingService } from '../services/bookingService';
import { authenticate, AuthenticatedRequest, requireAdmin } from '../middleware/authMiddleware';
import { parsePositiveId } from '../utils/parseId';

export function createEventRouter(
  eventService: EventService,
  bookingService: BookingService
): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await eventService.listUpcomingEvents());
    } catch (err) {
      next(err);
    }
  });

  router.get('/search', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, venue, category, startDate, endDate, minPrice, maxPrice } = req.query;
      const events = await eventService.searchEvents({
        name: typeof name === 'string' ? name : undefined,
        venue: typeof venue === 'string' ? venue : undefined,
        category: typeof category === 'string' ? category : undefined,
        startDate: typeof startDate === 'string' ? startDate : undefined,
        endDate: typeof endDate === 'string' ? endDate : undefined,
        minPrice: typeof minPrice === 'string' && minPrice !== '' ? Number(minPrice) : undefined,
        maxPrice: typeof maxPrice === 'string' && maxPrice !== '' ? Number(maxPrice) : undefined,
      });
      res.status(200).json(events);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const created = await eventService.createEvent(req.body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveId(req.params.id, 'event ID');
      const updated = await eventService.updateEvent(id, req.body);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveId(req.params.id, 'event ID');
      await eventService.deleteEvent(id);
      res.status(200).json({ message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/add-seats', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parsePositiveId(req.params.id, 'event ID');
      const seats = Number(req.body?.seats);
      const updated = await eventService.addSeats(id, seats);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/book', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const eventId = parsePositiveId(req.params.id, 'event ID');
      const tickets = Number(req.body?.tickets);
      const booking = await bookingService.bookTickets(req.user!.userId, eventId, tickets);
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
