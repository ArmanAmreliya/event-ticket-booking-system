import type { AuthResponse, BookingWithEvent, EventItem, UserRole } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getFriendlyStatusMessage(status: number): string {
  if (status >= 500) {
    return `Server is temporarily unavailable (${status}). Make sure the backend service is running and try again.`;
  }
  if (status === 404) {
    return 'The requested service endpoint could not be found (404).';
  }
  if (status === 401) {
    return 'Invalid credentials or your session has expired. Please sign in again.';
  }
  if (status === 403) {
    return 'You do not have permission to perform this action.';
  }
  return `Request failed with status ${status}. Please try again.`;
}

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

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the server. Please check your internet connection or ensure the backend is running.'
    );
  }

  const rawText = await res.text();
  let data: { error?: string; message?: string } = {};
  if (rawText) {
    try {
      data = JSON.parse(rawText) as { error?: string; message?: string };
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    const serverMsg = data.error || data.message;
    throw new Error(serverMsg || getFriendlyStatusMessage(res.status));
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
