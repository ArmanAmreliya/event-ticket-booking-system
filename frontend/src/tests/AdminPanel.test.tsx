import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AdminPanel } from '../components/AdminPanel';
import { api } from '../api/client';

vi.mock('../api/client', () => ({
  api: {
    searchEvents: vi.fn(),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addSeats: vi.fn(),
  },
}));

/**
 * Simple TDD tests for AdminPanel (create, add seats, delete events).
 */
describe('AdminPanel (TDD)', () => {
  const sampleEvent = {
    id: 1,
    event_code: 'CON-2026-01',
    name: 'Indie Night Live',
    venue: 'City Arena',
    category: 'concert',
    date_time: new Date(Date.now() + 7 * 86400000).toISOString(),
    ticket_price: 60,
    seats_available: 100,
    created_at: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads and displays existing events in the admin table', async () => {
    // 1. Arrange
    vi.mocked(api.searchEvents).mockResolvedValueOnce([sampleEvent]);

    // 2. Act
    render(<AdminPanel token="admin-token" onNotify={vi.fn()} />);

    // 3. Assert
    expect(await screen.findByText('Indie Night Live')).toBeInTheDocument();
    expect(screen.getByText('CON-2026-01')).toBeInTheDocument();
  });

  it('creates a new event when the form is submitted', async () => {
    // 1. Arrange
    vi.mocked(api.searchEvents).mockResolvedValue([]);
    vi.mocked(api.createEvent).mockResolvedValueOnce(sampleEvent);
    const onNotify = vi.fn();

    render(<AdminPanel token="admin-token" onNotify={onNotify} />);

    // 2. Act: fill required inputs and submit
    fireEvent.change(screen.getByPlaceholderText('CON-2026-01'), {
      target: { value: 'CON-2026-01' },
    });
    fireEvent.change(screen.getByPlaceholderText('Summer Music Festival'), {
      target: { value: 'Indie Night Live' },
    });
    fireEvent.change(screen.getByPlaceholderText('Golden Gate Pavilion'), {
      target: { value: 'City Arena' },
    });
    const dateInput = document.querySelector('input[type="datetime-local"]') as HTMLInputElement;
    fireEvent.change(dateInput, { target: { value: '2027-02-15T19:00' } });

    fireEvent.click(screen.getByRole('button', { name: /create event/i }));

    // 3. Assert
    await waitFor(() => {
      expect(api.createEvent).toHaveBeenCalledTimes(1);
      expect(onNotify).toHaveBeenCalledWith('Event created successfully.', 'success');
    });
  });

  it('deletes an event when Delete button is clicked', async () => {
    // 1. Arrange
    vi.mocked(api.searchEvents).mockResolvedValue([sampleEvent]);
    vi.mocked(api.deleteEvent).mockResolvedValueOnce({ message: 'Deleted' });
    const onNotify = vi.fn();

    render(<AdminPanel token="admin-token" onNotify={onNotify} />);
    await screen.findByText('Indie Night Live');

    // 2. Act
    fireEvent.click(screen.getByTitle('Delete'));

    // 3. Assert
    await waitFor(() => {
      expect(api.deleteEvent).toHaveBeenCalledWith('admin-token', 1);
      expect(onNotify).toHaveBeenCalledWith('Event deleted.', 'success');
    });
  });
});
