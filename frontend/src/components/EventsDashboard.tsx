import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, MapPin, Search, Ticket, X, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import type { EventItem } from '../types';

interface EventsDashboardProps {
  token: string;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const CATEGORIES = ['', 'concert', 'conference', 'sports', 'theatre'];

export const EventsDashboard: React.FC<EventsDashboardProps> = ({ token, onNotify }) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filters
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Booking modal state
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);

  const loadUpcomingEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getEvents(token);
      setEvents(data);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to load events', 'error');
    } finally {
      setLoading(false);
    }
  }, [token, onNotify]);

  useEffect(() => {
    loadUpcomingEvents();
  }, [loadUpcomingEvents]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api.searchEvents(token, {
        name,
        venue,
        category,
        minPrice,
        maxPrice,
        startDate: startDate ? new Date(startDate).toISOString() : undefined,
        endDate: endDate ? new Date(endDate).toISOString() : undefined,
      });
      setEvents(data);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Search failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setName('');
    setVenue('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setStartDate('');
    setEndDate('');
    loadUpcomingEvents();
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    setBookingLoading(true);
    try {
      await api.bookTickets(token, selectedEvent.id, ticketCount);
      onNotify(
        `Booked ${ticketCount} ticket(s) for "${selectedEvent.name}"!`,
        'success'
      );
      setSelectedEvent(null);
      setTicketCount(1);
      await loadUpcomingEvents();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Booking failed', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Search className="w-5 h-5 text-indigo-600" />
            Find Upcoming Events
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-sm text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Event name..."
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Venue..."
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat || 'all'} value={cat}>
                {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : 'All Categories'}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min $"
              className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max $"
              className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs text-slate-500 mb-1">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-sm transition cursor-pointer"
          >
            Search Events
          </button>
        </div>
      </form>

      {/* Events Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-500">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          No upcoming events match your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const isPast = new Date(ev.date_time).getTime() <= Date.now();
            const isSoldOut = ev.seats_available <= 0;
            const disabled = isPast || isSoldOut;

            return (
              <div
                key={ev.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 capitalize">
                      {ev.category}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{ev.event_code}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2">{ev.name}</h3>

                  <div className="space-y-1.5 text-sm text-slate-600 mb-4">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{ev.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{new Date(ev.date_time).toLocaleString()}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-slate-900">${ev.ticket_price.toFixed(2)}</p>
                    <p
                      className={`text-xs font-medium ${
                        isSoldOut ? 'text-red-600' : 'text-emerald-600'
                      }`}
                    >
                      {isSoldOut ? 'Sold Out' : `${ev.seats_available} seats left`}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedEvent(ev);
                      setTicketCount(1);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition ${
                      disabled
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
                    }`}
                  >
                    <Ticket className="w-4 h-4" />
                    {isPast ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Book Tickets</h3>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-semibold text-slate-900">{selectedEvent.name}</p>
              <p className="text-xs text-slate-500">
                {selectedEvent.venue} • {new Date(selectedEvent.date_time).toLocaleString()}
              </p>
              <p className="text-sm font-medium text-indigo-600 mt-1">
                ${selectedEvent.ticket_price.toFixed(2)} per ticket ({selectedEvent.seats_available} available)
              </p>
            </div>

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Number of Tickets
                </label>
                <input
                  type="number"
                  min={1}
                  max={selectedEvent.seats_available}
                  step={1}
                  required
                  value={ticketCount}
                  onChange={(e) => setTicketCount(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between text-sm font-semibold text-slate-900 pt-2 border-t border-slate-100">
                <span>Total Price</span>
                <span className="text-lg text-indigo-600">
                  ${(selectedEvent.ticket_price * ticketCount).toFixed(2)}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="w-1/2 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-1/2 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg text-sm font-semibold cursor-pointer"
                >
                  {bookingLoading ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
