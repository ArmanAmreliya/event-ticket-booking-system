import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { App } from '../App';
import { api } from '../api/client';

vi.mock('../api/client', () => ({
  api: {
    getEvents: vi.fn(),
    getMyBookings: vi.fn(),
    searchEvents: vi.fn(),
  },
}));

describe('App Routing (TDD)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders LandingPage at "/" when unauthenticated', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/explore events/i)).toBeInTheDocument();
  });

  it('renders Login page at "/login" and Register page at "/register"', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Welcome back.')).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText('Create your pass.')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from "/events" to "/login"', () => {
    render(
      <MemoryRouter initialEntries={['/events']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Welcome back.')).toBeInTheDocument();
  });

  it('renders ProfileSettingsPage at "/settings" when authenticated', () => {
    localStorage.setItem('etbs_token', 'valid-token');
    localStorage.setItem(
      'etbs_user',
      JSON.stringify({
        id: 1,
        name: 'Feronica',
        email: 'feronica@example.com',
        role: 'user',
        created_at: new Date().toISOString(),
      })
    );

    render(
      <MemoryRouter initialEntries={['/settings']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Hi, Feronica!')).toBeInTheDocument();
  });

  it('redirects non-admin users from "/admin" to "/events"', async () => {
    localStorage.setItem('etbs_token', 'valid-token');
    localStorage.setItem(
      'etbs_user',
      JSON.stringify({
        id: 1,
        name: 'Feronica',
        email: 'feronica@example.com',
        role: 'user',
        created_at: new Date().toISOString(),
      })
    );
    vi.mocked(api.getEvents).mockResolvedValueOnce([]);

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByText('Find your next event.')).toBeInTheDocument();
  });
});
