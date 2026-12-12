import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MyBookingsPage } from '../components/MyBookingsPage';
import { api } from '../api/client';

vi.mock('../api/client', () => ({
  api: {
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

describe('MyBookingsPage (TDD)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('filters bookings across Upcoming and Cancelled tabs', async () => {
    const futureIso = new Date(Date.now() + 5 * 86400000).toISOString();

    vi.mocked(api.getMyBookings).mockResolvedValueOnce([
      {
        id: 1,
        user_id: 1,
        event_id: 10,
        tickets: 2,
        total_price: 150,
        booking_time: new Date().toISOString(),
        status: 'confirmed',
        event_code: 'MUS-2026-01',
        event_name: 'Upcoming Concert',
        venue: 'Arena',
        category: 'concert',
        event_date_time: futureIso,
      },
      {
        id: 2,
        user_id: 1,
        event_id: 11,
        tickets: 1,
        total_price: 50,
        booking_time: new Date().toISOString(),
        status: 'cancelled',
        event_code: 'ART-2026-02',
        event_name: 'Cancelled Art Show',
        venue: 'Gallery',
        category: 'theatre',
        event_date_time: futureIso,
      },
    ]);

    render(<MyBookingsPage token="test-token" onNotify={vi.fn()} />);

    expect(await screen.findByText('Upcoming Concert')).toBeInTheDocument();
    expect(screen.queryByText('Cancelled Art Show')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cancelled/i }));
    await waitFor(() => {
      expect(screen.getByText('Cancelled Art Show')).toBeInTheDocument();
      expect(screen.queryByText('Upcoming Concert')).not.toBeInTheDocument();
    });
  });

  it('cancels an upcoming booking and notifies the user', async () => {
    // 1. Arrange
    const futureIso = new Date(Date.now() + 5 * 86400000).toISOString();
    const booking = {
      id: 7,
      user_id: 1,
      event_id: 10,
      tickets: 2,
      total_price: 150,
      booking_time: new Date().toISOString(),
      status: 'confirmed' as const,
      event_code: 'MUS-2026-01',
      event_name: 'Upcoming Concert',
      venue: 'Arena',
      category: 'concert',
      event_date_time: futureIso,
    };

    vi.mocked(api.getMyBookings).mockResolvedValue([booking]);
    vi.mocked(api.cancelBooking).mockResolvedValueOnce({ ...booking, status: 'cancelled' });
    const onNotify = vi.fn();

    render(<MyBookingsPage token="test-token" onNotify={onNotify} />);
    await screen.findByText('Upcoming Concert');

    // 2. Act: click Cancel Booking
    fireEvent.click(screen.getByRole('button', { name: /cancel booking/i }));

    // 3. Assert
    await waitFor(() => {
      expect(api.cancelBooking).toHaveBeenCalledWith('test-token', 7);
      expect(onNotify).toHaveBeenCalledWith(
        'Booking #7 cancelled and seats restored.',
        'success'
      );
    });
  });
});
