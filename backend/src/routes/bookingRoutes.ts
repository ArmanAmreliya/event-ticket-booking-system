import { Router, Response, NextFunction } from 'express';
import { BookingService } from '../services/bookingService';
import { authenticate, AuthenticatedRequest } from '../middleware/authMiddleware';
import { parsePositiveId } from '../utils/parseId';

export function createBookingRouter(bookingService: BookingService): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/me', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const bookings = bookingService.getUserBookings(req.user!.userId);
      res.status(200).json(bookings);
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/cancel', (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const bookingId = parsePositiveId(req.params.id, 'booking ID');
      const cancelled = bookingService.cancelBooking(req.user!.userId, bookingId);
      res.status(200).json(cancelled);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
