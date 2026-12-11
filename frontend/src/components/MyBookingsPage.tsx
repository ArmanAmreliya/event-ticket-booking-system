import React, { useEffect, useState, useCallback } from 'react';
import { Ticket } from 'lucide-react';
import { api } from '../api/client';
import type { BookingWithEvent } from '../types';
import { ETicketCard } from './ETicketCard';

interface MyBookingsPageProps {
  token: string;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

type TicketFilter = 'upcoming' | 'past' | 'cancelled';

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({ token, onNotify }) => {
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<TicketFilter>('upcoming');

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

  const nowMs = Date.now();
  const filteredBookings = bookings.filter((b) => {
    const isPast = new Date(b.event_date_time).getTime() <= nowMs;
    if (filter === 'cancelled') return b.status === 'cancelled';
    if (filter === 'past') return b.status === 'confirmed' && isPast;
    return b.status === 'confirmed' && !isPast;
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2].map((n) => (
          <div key={n} className="h-96 rounded-[26px] bg-white border border-slate-200 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">History Ticket</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0D0E1E]">E-Tickets</h1>
        </div>

        {/* Upcoming / Past / Cancelled Pill Tabs (From Reference Screen) */}
        <div className="inline-flex bg-white p-1.5 rounded-full border border-slate-200/90 shadow-2xs self-start">
          {(['upcoming', 'past', 'cancelled'] as TicketFilter[]).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold capitalize transition cursor-pointer ${
                  active
                    ? 'bg-[#6C7CF8] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0D0E1E]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-[26px] border border-slate-200 p-12 text-center text-slate-500">
          <Ticket className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <p className="font-bold text-[#0D0E1E]">No {filter} E-Tickets</p>
          <p className="text-sm mt-1">
            {filter === 'upcoming'
              ? 'Browse upcoming events to book your next pass.'
              : `You have no ${filter} tickets in your history.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.map((b) => {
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
      )}
    </div>
  );
};
