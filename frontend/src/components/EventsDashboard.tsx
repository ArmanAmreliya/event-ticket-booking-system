import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { EventItem } from '../types';

interface EventsDashboardProps {
  token: string;
  userName: string;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const CATEGORIES = [
  { key: '', label: 'All Event' },
  { key: 'concert', label: 'Concert' },
  { key: 'conference', label: 'Conference' },
  { key: 'sports', label: 'Sports' },
  { key: 'theatre', label: 'Theatre' },
];

const CARD_THEMES = [
  {
    bg: 'bg-[#6C7CF8] text-white',
    badge: 'bg-[#0D0E1E] text-white',
    sub: 'text-white/80',
    pill: 'bg-white/20 text-white',
    btn: 'bg-[#0D0E1E] hover:bg-[#1e203d] text-white',
  },
  {
    bg: 'bg-gradient-to-br from-[#6FE3B0] to-[#56D39F] text-[#0D0E1E]',
    badge: 'bg-[#0D0E1E] text-white',
    sub: 'text-[#0D0E1E]/75',
    pill: 'bg-[#0D0E1E]/10 text-[#0D0E1E]',
    btn: 'bg-[#0D0E1E] hover:bg-[#1e203d] text-white',
  },
  {
    bg: 'bg-white text-[#0D0E1E] border border-slate-200/90',
    badge: 'bg-[#6C7CF8] text-white',
    sub: 'text-slate-500',
    pill: 'bg-[#F5F6FA] text-slate-700',
    btn: 'bg-[#0D0E1E] hover:bg-[#1e203d] text-white',
  },
];

export const EventsDashboard: React.FC<EventsDashboardProps> = ({
  token,
  userName,
  onNotify,
}) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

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

  const runSearch = async (overrideCategory?: string) => {
    setLoading(true);
    const activeCat = overrideCategory !== undefined ? overrideCategory : category;
    try {
      const data = await api.searchEvents(token, {
        name,
        venue,
        category: activeCat,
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

  const handleCategoryClick = (catKey: string) => {
    setCategory(catKey);
    if (!catKey && !name && !venue && !minPrice && !maxPrice && !startDate && !endDate) {
      loadUpcomingEvents();
    } else {
      runSearch(catKey);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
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
      onNotify(`Booked ${ticketCount} ticket(s) for "${selectedEvent.name}"!`, 'success');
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
    <div className="space-y-6 animate-fade-up">
      {/* Greeting & Headline */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Hi, {userName}</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0D0E1E] mt-0.5">
            Find your next event.
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={`self-start sm:self-auto px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 border transition cursor-pointer ${
            showFilters
              ? 'bg-[#0D0E1E] text-white border-[#0D0E1E]'
              : 'bg-white text-[#0D0E1E] border-slate-200 hover:bg-slate-100'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {showFilters ? 'Hide Filters' : 'Search & Filter'}
        </button>
      </div>

      {/* Category Pill Strip */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = category === cat.key;
          return (
            <button
              key={cat.key || 'all'}
              type="button"
              onClick={() => handleCategoryClick(cat.key)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                active
                  ? 'bg-[#0D0E1E] text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:text-[#0D0E1E]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Collapsible Search & Filter Panel */}
      {showFilters && (
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white rounded-[24px] shadow-sm border border-slate-200 p-5 space-y-4 animate-fade-up"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#0D0E1E] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#6C7CF8]" />
              Refine Results
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-slate-500 hover:text-[#6C7CF8] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Event name..."
              className="px-4 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
            />
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Venue or city..."
              className="px-4 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min $"
                className="w-1/2 px-3 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
              />
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max $"
                className="w-1/2 px-3 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                title="From date"
                className="w-1/2 px-3 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-xs focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                title="To date"
                className="w-1/2 px-3 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-xs focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-[#0D0E1E] hover:bg-[#1e203d] text-white text-sm font-semibold transition cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </form>
      )}

      {/* Section Header */}
      <div className="flex items-center justify-between pt-1">
        <h2 className="text-lg font-bold text-[#0D0E1E]">Discover Upcoming Events</h2>
        <span className="text-xs font-semibold text-[#6C7CF8]">{events.length} available</span>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-[26px] bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-[26px] border border-slate-200 p-12 text-center text-slate-500">
          <Sparkles className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <p className="font-semibold text-[#0D0E1E]">No events found</p>
          <p className="text-sm mt-1">Try adjusting your category or search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev, index) => {
            const theme = CARD_THEMES[index % CARD_THEMES.length];
            const dt = new Date(ev.date_time);
            const day = dt.getDate();
            const month = dt.toLocaleString('en-US', { month: 'short' });
            const isPast = dt.getTime() <= Date.now();
            const isSoldOut = ev.seats_available <= 0;
            const disabled = isPast || isSoldOut;

            return (
              <div
                key={ev.id}
                className={`${theme.bg} rounded-[26px] p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between`}
              >
                <div>
                  {/* Top Row: Circular Date Badge + Venue + Code */}
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`${theme.badge} w-12 h-12 rounded-full flex flex-col items-center justify-center shrink-0 shadow-xs`}
                      >
                        <span className="text-sm font-extrabold leading-none">{day}</span>
                        <span className="text-[10px] font-medium opacity-85 mt-0.5">{month}</span>
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xs font-medium truncate ${theme.sub}`}>{ev.venue}</p>
                        <p className={`text-[11px] font-mono opacity-75 ${theme.sub}`}>
                          {ev.event_code}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`${theme.pill} px-3 py-1 rounded-full text-xs font-semibold capitalize shrink-0`}
                    >
                      {ev.category}
                    </span>
                  </div>

                  {/* Event Title */}
                  <h3 className="text-xl font-extrabold tracking-tight leading-snug mb-2">
                    {ev.name}
                  </h3>

                  <p className={`text-xs flex items-center gap-1.5 ${theme.sub}`}>
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    {dt.toLocaleString()}
                  </p>
                </div>

                {/* Bottom Price & Book CTA */}
                <div className="mt-6 pt-4 border-t border-current/10 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-2xl font-extrabold leading-none">
                      ${ev.ticket_price.toFixed(2)}
                    </p>
                    <p className={`text-xs font-medium mt-1 ${theme.sub}`}>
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
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-1.5 transition ${
                      disabled
                        ? 'bg-black/15 text-current/50 cursor-not-allowed'
                        : `${theme.btn} shadow-sm cursor-pointer`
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

      {/* Event Detail & Booking Modal (Inspired by Middle Reference Screen) */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-[#0D0E1E]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl max-w-md w-full overflow-hidden animate-modal-pop">
            {/* Banner Header */}
            <div className="bg-[#6C7CF8] text-white p-6 relative">
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center absolute right-5 top-5 transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold capitalize">
                {selectedEvent.category}
              </span>
              <h3 className="text-2xl font-extrabold mt-3 pr-10">{selectedEvent.name}</h3>
              <p className="text-xs text-white/80 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(selectedEvent.date_time).toLocaleString()}
              </p>
            </div>

            {/* Info Tiles */}
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-[#F5F6FA] rounded-2xl p-3">
                  <p className="text-[11px] text-slate-500 font-medium">Price</p>
                  <p className="text-base font-extrabold text-[#0D0E1E] mt-0.5">
                    ${selectedEvent.ticket_price.toFixed(0)}
                  </p>
                </div>
                <div className="bg-[#F5F6FA] rounded-2xl p-3">
                  <p className="text-[11px] text-slate-500 font-medium">Seats Left</p>
                  <p className="text-base font-extrabold text-[#0D0E1E] mt-0.5 flex items-center justify-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#6C7CF8]" />
                    {selectedEvent.seats_available}
                  </p>
                </div>
                <div className="bg-[#F5F6FA] rounded-2xl p-3">
                  <p className="text-[11px] text-slate-500 font-medium">Code</p>
                  <p className="text-xs font-bold font-mono text-[#0D0E1E] mt-1 truncate">
                    {selectedEvent.event_code}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-slate-600 bg-[#F5F6FA] rounded-2xl p-3.5">
                <MapPin className="w-4 h-4 text-[#6C7CF8] shrink-0" />
                <span className="font-medium text-[#0D0E1E]">{selectedEvent.venue}</span>
              </div>

              <form onSubmit={handleBookSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0D0E1E]">Select Tickets</span>
                  <div className="flex items-center gap-3 bg-[#F5F6FA] rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => setTicketCount((c) => Math.max(1, c - 1))}
                      className="w-8 h-8 rounded-full bg-white shadow-xs flex items-center justify-center text-[#0D0E1E] hover:bg-slate-100 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-6 text-center font-bold text-sm">{ticketCount}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTicketCount((c) => Math.min(selectedEvent.seats_available, c + 1))
                      }
                      className="w-8 h-8 rounded-full bg-white shadow-xs flex items-center justify-center text-[#0D0E1E] hover:bg-slate-100 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Total Amount</span>
                  <span className="text-2xl font-extrabold text-[#0D0E1E]">
                    ${(selectedEvent.ticket_price * ticketCount).toFixed(2)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 rounded-full bg-[#0D0E1E] hover:bg-[#1e203d] disabled:opacity-60 text-white font-semibold text-sm shadow-lg transition cursor-pointer"
                >
                  {bookingLoading ? 'Confirming...' : 'Continue & Book Tickets'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
