import type { AuthResponse, BookingWithEvent, EventItem, UserRole } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  register: (body: { name: string; email: string; password: string; role: UserRole }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  getEvents: (token: string) => request<EventItem[]>('/events', {}, token),

  searchEvents: (
    token: string,
    params: {
      name?: string;
      venue?: string;
      category?: string;
      startDate?: string;
      endDate?: string;
      minPrice?: string;
      maxPrice?: string;
    }
  ) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val && val.trim() !== '') {
        query.set(key, val.trim());
      }
    });
    const qs = query.toString();
    return request<EventItem[]>(`/events/search${qs ? `?${qs}` : ''}`, {}, token);
  },

  createEvent: (
    token: string,
    body: Omit<EventItem, 'id' | 'created_at'>
  ) => request<EventItem>('/events', { method: 'POST', body: JSON.stringify(body) }, token),

  updateEvent: (
    token: string,
    id: number,
    body: Partial<Omit<EventItem, 'id' | 'created_at'>>
  ) => request<EventItem>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(body) }, token),

  deleteEvent: (token: string, id: number) =>
    request<{ message: string }>(`/events/${id}`, { method: 'DELETE' }, token),

  addSeats: (token: string, id: number, seats: number) =>
    request<EventItem>(
      `/events/${id}/add-seats`,
      { method: 'POST', body: JSON.stringify({ seats }) },
      token
    ),

  bookTickets: (token: string, eventId: number, tickets: number) =>
    request<BookingWithEvent>(
      `/events/${eventId}/book`,
      { method: 'POST', body: JSON.stringify({ tickets }) },
      token
    ),

  getMyBookings: (token: string) => request<BookingWithEvent[]>('/bookings/me', {}, token),

  cancelBooking: (token: string, bookingId: number) =>
    request<BookingWithEvent>(`/bookings/${bookingId}/cancel`, { method: 'POST' }, token),
};
