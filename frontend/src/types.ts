export type UserRole = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface EventItem {
  id: number;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
  created_at: string;
}

export interface BookingWithEvent {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price: number;
  booking_time: string;
  status: 'confirmed' | 'cancelled';
  event_code: string;
  event_name: string;
  venue: string;
  category: string;
  event_date_time: string;
}
