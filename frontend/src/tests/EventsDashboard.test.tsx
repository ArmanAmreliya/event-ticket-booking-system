import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventsDashboard } from '../components/EventsDashboard';
import { api } from '../api/client';

vi.mock('../api/client', () => ({
  api: {
    getEvents: vi.fn(),
    searchEvents: vi.fn(),
    bookTickets: vi.fn(),
  },
}));

describe('EventsDashboard (TDD)', () => {
  const futureIso = new Date(Date.now() + 5 * 86400000).toISOString();

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders upcoming events and disables Book button for sold out events', async () => {
    vi.mocked(api.getEvents).mockResolvedValueOnce([
      {
        id: 1,
        event_code: 'MUS-2026-01',
        name: 'Groove Beats Day Fest',
        venue: 'Golden Gate Pavilion',
        category: 'concert',
        date_time: futureIso,
        ticket_price: 75,
        seats_available: 10,
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        event_code: 'ART-2026-02',
        name: 'Sold Out Expo',
        venue: 'City Hall',
        category: 'theatre',
        date_time: futureIso,
        ticket_price: 45,
        seats_available: 0,
        created_at: new Date().toISOString(),
      },
    ]);

    render(
      <EventsDashboard
        token="test-token"
        userName="Feronica"
        onNotify={vi.fn()}
        onGoToBookings={vi.fn()}
      />
    );

    expect(await screen.findByText('Groove Beats Day Fest')).toBeInTheDocument();
    expect(screen.getByText('Sold Out Expo')).toBeInTheDocument();

    const soldOutBtn = screen.getByRole('button', { name: /sold out/i });
    expect(soldOutBtn).toBeDisabled();
  });

  it('books tickets through modal and shows E-Ticket confirmation', async () => {
    const eventItem = {
      id: 1,
      event_code: 'MUS-2026-01',
      name: 'Groove Beats Day Fest',
      venue: 'Golden Gate Pavilion',
      category: 'concert',
      date_time: futureIso,
      ticket_price: 75,
      seats_available: 10,
      created_at: new Date().toISOString(),
    };

    vi.mocked(api.getEvents).mockResolvedValue([eventItem]);
    vi.mocked(api.bookTickets).mockResolvedValueOnce({
      id: 12,
      user_id: 1,
      event_id: 1,
      tickets: 1,
      total_price: 75,
      booking_time: new Date().toISOString(),
      status: 'confirmed',
      event_code: 'MUS-2026-01',
      event_name: 'Groove Beats Day Fest',
      venue: 'Golden Gate Pavilion',
      category: 'concert',
      event_date_time: futureIso,
    });

    render(
      <EventsDashboard
        token="test-token"
        userName="Feronica"
        onNotify={vi.fn()}
        onGoToBookings={vi.fn()}
      />
    );

    const bookBtn = await screen.findByRole('button', { name: /^book$/i });
    fireEvent.click(bookBtn);

    const continueBtn = screen.getByRole('button', { name: /continue/i });
    fireEvent.click(continueBtn);

    await waitFor(() => {
      expect(api.bookTickets).toHaveBeenCalledWith('test-token', 1, 1);
      expect(
        screen.getByText('Success! Your E-Ticket Has Been Saved')
      ).toBeInTheDocument();
    });
  });

  it('allows bookmarking an event and filtering by Saved', async () => {
    // 1. Arrange: two upcoming events
    vi.mocked(api.getEvents).mockResolvedValueOnce([
      {
        id: 1,
        event_code: 'MUS-2026-01',
        name: 'First Concert',
        venue: 'Arena A',
        category: 'concert',
        date_time: futureIso,
        ticket_price: 50,
        seats_available: 20,
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        event_code: 'ART-2026-02',
        name: 'Second Show',
        venue: 'Hall B',
        category: 'theatre',
        date_time: futureIso,
        ticket_price: 40,
        seats_available: 15,
        created_at: new Date().toISOString(),
      },
    ]);

    render(
      <EventsDashboard
        token="test-token"
        userName="Feronica"
        onNotify={vi.fn()}
        onGoToBookings={vi.fn()}
      />
    );

    await screen.findByText('First Concert');

    // 2. Act: bookmark only the first event, then click Saved filter
    const saveButtons = screen.getAllByLabelText(/save event/i);
    fireEvent.click(saveButtons[0]);
    fireEvent.click(screen.getByRole('button', { name: /saved \(1\)/i }));

    // 3. Assert: only the saved event remains visible
    expect(screen.getByText('First Concert')).toBeInTheDocument();
    expect(screen.queryByText('Second Show')).not.toBeInTheDocument();
  });
});
