import React, { useEffect, useState, useCallback } from 'react';
import { Ticket } from 'lucide-react';
import { api } from '../api/client';
import type { BookingWithEvent } from '../types';
import { ETicketCard } from './ETicketCard';

interface MyBookingsPageProps {
  token: string;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({ token, onNotify }) => {
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMyBookings(token);
      setBookings(data);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  }, [token, onNotify]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (booking: BookingWithEvent) => {
    setCancellingId(booking.id);
    try {
      await api.cancelBooking(token, booking.id);
      onNotify(`Booking #${booking.id} cancelled and seats restored.`, 'success');
      await loadBookings();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Cancellation failed', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2].map((n) => (
          <div key={n} className="h-96 rounded-[26px] bg-white border border-slate-200 animate-pulse" />
        ))}
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="bg-white rounded-[26px] border border-slate-200 p-12 text-center text-slate-500 animate-fade-up">
        <Ticket className="w-10 h-10 mx-auto mb-3 text-slate-300" />
        <p className="font-bold text-[#0D0E1E]">No E-Tickets yet</p>
        <p className="text-sm mt-1">Browse upcoming events to book your first pass.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Your Digital Passes</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0D0E1E]">E-Tickets</h1>
        </div>
        <span className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#0D0E1E]">
          {bookings.length} Total
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookings.map((b) => {
          const eventStarted = new Date(b.event_date_time).getTime() <= Date.now();
          const canCancel = b.status === 'confirmed' && !eventStarted;
          const orderId = `ETB-${String(b.id).padStart(5, '0')}`;

          return (
            <ETicketCard
              key={b.id}
              orderId={orderId}
              eventCode={b.event_code}
              eventName={b.event_name}
              category={b.category}
              venue={b.venue}
              dateTime={b.event_date_time}
              tickets={b.tickets}
              totalPrice={b.total_price}
              status={b.status}
              canCancel={canCancel}
              cancelling={cancellingId === b.id}
              onCancel={() => handleCancel(b)}
            />
          );
        })}
      </div>
    </div>
  );
};
