import React, { useEffect, useState, useCallback } from 'react';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { api } from '../api/client';
import type { BookingWithEvent } from '../types';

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
    return <div className="text-center py-12 text-slate-500">Loading your bookings...</div>;
  }

  if (bookings.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
        <Ticket className="w-10 h-10 mx-auto mb-3 text-slate-300" />
        <p className="font-medium text-slate-700">You have no bookings yet.</p>
        <p className="text-sm">Browse upcoming events to book your first ticket!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">My Bookings</h2>
      <div className="grid grid-cols-1 gap-4">
        {bookings.map((b) => {
          const eventStarted = new Date(b.event_date_time).getTime() <= Date.now();
          const canCancel = b.status === 'confirmed' && !eventStarted;

          return (
            <div
              key={b.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`px-2.5 py-0.5 text-xs font-semibold rounded-full capitalize ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {b.status}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{b.event_code}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">{b.event_name}</h3>

                <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {b.venue}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {new Date(b.event_date_time).toLocaleString()}
                  </span>
                </div>

                <p className="text-xs text-slate-400">
                  Booked on {new Date(b.booking_time).toLocaleString()}
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                <div className="text-right">
                  <p className="text-sm text-slate-600">{b.tickets} ticket(s)</p>
                  <p className="text-lg font-bold text-slate-900">${b.total_price.toFixed(2)}</p>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    disabled={cancellingId === b.id}
                    onClick={() => handleCancel(b)}
                    className="px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                  >
                    <XCircle className="w-4 h-4" />
                    {cancellingId === b.id ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
