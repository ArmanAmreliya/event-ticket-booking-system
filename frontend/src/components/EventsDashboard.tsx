import React, { useState, useEffect, useCallback } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { BookingWithEvent, EventItem } from '../types';
import {
  ATTENDEE_AVATARS,
  CITIES,
  FEATURED_STARS,
  getEventOrganizer,
  getEventPhoto,
  TOP_ORGANIZERS,
} from '../data/catalogMeta';
import { CategoryIcon } from './icons/BrandMark';

interface EventsDashboardProps {
  token: string;
  userName: string;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  onGoToBookings: () => void;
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
  onGoToBookings,
}) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Interactive discovery state
  const [selectedCity, setSelectedCity] = useState('All Cities');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    const raw = localStorage.getItem('etbs_saved_events');
    return raw ? (JSON.parse(raw) as number[]) : [];
  });
  const [followedOrgs, setFollowedOrgs] = useState<string[]>(() => {
    const raw = localStorage.getItem('etbs_followed_orgs');
    return raw ? (JSON.parse(raw) as string[]) : ['org-1'];
  });

  // Search filters
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Booking modal & success state
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    booking: BookingWithEvent;
    event: EventItem;
  } | null>(null);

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

  const toggleSaveEvent = (id: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem('etbs_saved_events', JSON.stringify(next));
      return next;
    });
  };

  const toggleFollowOrg = (orgId: string) => {
    setFollowedOrgs((prev) => {
      const next = prev.includes(orgId)
        ? prev.filter((item) => item !== orgId)
        : [...prev, orgId];
      localStorage.setItem('etbs_followed_orgs', JSON.stringify(next));
      return next;
    });
  };

  const runSearch = async (overrideCategory?: string) => {
    setLoading(true);
    const activeCat = overrideCategory !== undefined ? overrideCategory : category;
    try {
      const data = await api.searchEvents(token, {
        name,
        venue: venue || (selectedCity !== 'All Cities' ? selectedCity : undefined),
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
    setSavedOnly(false);
    setCategory(catKey);
    if (!catKey && !name && !venue && !minPrice && !maxPrice && !startDate && !endDate && selectedCity === 'All Cities') {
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
    setSelectedCity('All Cities');
    setSavedOnly(false);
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
      const booking = await api.bookTickets(token, selectedEvent.id, ticketCount);
      setConfirmedBooking({ booking, event: selectedEvent });
      setSelectedEvent(null);
      setTicketCount(1);
      await loadUpcomingEvents();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Booking failed', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const visibleEvents = events.filter((ev) => {
    if (savedOnly && !savedIds.includes(ev.id)) return false;
    if (selectedCity !== 'All Cities' && !ev.venue.toLowerCase().includes(selectedCity.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Greeting, Headline & City Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Hi, {userName}</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0D0E1E] mt-0.5">
            Find your next event.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-sm font-medium text-[#0D0E1E]">
            <MapPin className="w-4 h-4 text-[#6C7CF8]" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent focus:outline-none text-sm font-semibold cursor-pointer"
              aria-label="Filter by city"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 border transition cursor-pointer ${
              showFilters
                ? 'bg-[#0D0E1E] text-white border-[#0D0E1E]'
                : 'bg-white text-[#0D0E1E] border-slate-200 hover:bg-slate-100'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showFilters ? 'Hide Filters' : 'Filters'}
          </button>
        </div>
      </div>

      {/* Category Pill Strip + Saved Toggle */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = !savedOnly && category === cat.key;
          return (
            <button
              key={cat.key || 'all'}
              type="button"
              onClick={() => handleCategoryClick(cat.key)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap inline-flex items-center gap-2 transition cursor-pointer ${
                active
                  ? 'bg-[#0D0E1E] text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:text-[#0D0E1E]'
              }`}
            >
              <CategoryIcon category={cat.key || 'all'} className="w-4 h-4" />
              {cat.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition cursor-pointer ${
            savedOnly
              ? 'bg-[#6C7CF8] text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:text-[#0D0E1E]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          Saved ({savedIds.length})
        </button>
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
              Filter Events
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
              Save Changes
            </button>
          </div>
        </form>
      )}

      {/* Discover Events Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0D0E1E]">Discover Nearby Events</h2>
          <span className="text-xs font-semibold text-[#6C7CF8]">
            {visibleEvents.length} available
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-[26px] bg-white border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="bg-white rounded-[26px] border border-slate-200 p-12 text-center text-slate-500">
            <Sparkles className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p className="font-semibold text-[#0D0E1E]">No events match your filters</p>
            <p className="text-sm mt-1">Try switching categories or resetting your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleEvents.map((ev, index) => {
              const theme = CARD_THEMES[index % CARD_THEMES.length];
              const dt = new Date(ev.date_time);
              const day = dt.getDate();
              const month = dt.toLocaleString('en-US', { month: 'short' });
              const isPast = dt.getTime() <= Date.now();
              const isSoldOut = ev.seats_available <= 0;
              const disabled = isPast || isSoldOut;
              const isSaved = savedIds.includes(ev.id);
              const photoUrl = getEventPhoto(ev.event_code, ev.category);
              const organizer = getEventOrganizer(ev.category);

              return (
                <div
                  key={ev.id}
                  className={`${theme.bg} rounded-[26px] overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between`}
                >
                  {/* Event Photo Header */}
                  <div className="relative h-40 w-full overflow-hidden">
                    <img
                      src={photoUrl}
                      alt={ev.name}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

                    {/* Date Badge Overlay */}
                    <div
                      className={`${theme.badge} absolute top-3 left-3 w-11 h-11 rounded-full flex flex-col items-center justify-center shadow-md`}
                    >
                      <span className="text-xs font-extrabold leading-none">{day}</span>
                      <span className="text-[9px] font-medium opacity-85 mt-0.5">{month}</span>
                    </div>

                    {/* Bookmark Button */}
                    <button
                      type="button"
                      onClick={() => toggleSaveEvent(ev.id)}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition cursor-pointer ${
                        isSaved
                          ? 'bg-[#6C7CF8] text-white'
                          : 'bg-white/80 text-[#0D0E1E] hover:bg-white'
                      }`}
                      aria-label={isSaved ? 'Remove bookmark' : 'Save event'}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>

                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-semibold capitalize">
                      {ev.category}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className={`text-xs font-medium truncate ${theme.sub}`}>{organizer}</p>
                      <h3 className="text-xl font-extrabold tracking-tight leading-snug mt-0.5 mb-2">
                        {ev.name}
                      </h3>
                      <p className={`text-xs flex items-center gap-1.5 ${theme.sub}`}>
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{ev.venue}</span>
                      </p>
                      <p className={`text-xs flex items-center gap-1.5 mt-1 ${theme.sub}`}>
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        {dt.toLocaleString()}
                      </p>
                    </div>

                    {/* Attendee Stack + Price + Book CTA */}
                    <div className="mt-5 pt-4 border-t border-current/10 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-2xl font-extrabold leading-none">
                          ${ev.ticket_price.toFixed(0)}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <div className="flex -space-x-2">
                            {ATTENDEE_AVATARS.map((avatar, i) => (
                              <img
                                key={i}
                                src={avatar}
                                alt="Attendee"
                                className="w-5 h-5 rounded-full object-cover ring-2 ring-white/80"
                              />
                            ))}
                          </div>
                          <span className={`text-[11px] font-semibold ${theme.sub}`}>
                            {isSoldOut ? 'Sold Out' : `${ev.seats_available} left`}
                          </span>
                        </div>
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
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Top Organizers Near You & Meet the Stars (From Reference Screens) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Top Organizers */}
        <section className="lg:col-span-7 bg-white rounded-[26px] border border-slate-200/90 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0D0E1E]">Top Organizers Near You</h2>
            <span className="text-xs font-semibold text-[#6C7CF8]">Verified Hosts</span>
          </div>

          <div className="space-y-3">
            {TOP_ORGANIZERS.map((org) => {
              const isFollowing = followedOrgs.includes(org.id);
              return (
                <div
                  key={org.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl hover:bg-[#F5F6FA] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={org.avatar}
                      alt={org.name}
                      className="w-12 h-12 rounded-full object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#0D0E1E] truncate">{org.name}</p>
                      <p className="text-xs text-slate-500 truncate">{org.tagline}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFollowOrg(org.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold shrink-0 transition cursor-pointer ${
                      isFollowing
                        ? 'bg-[#F5F6FA] text-slate-600 border border-slate-200'
                        : 'bg-[#0D0E1E] text-white hover:bg-[#1e203d]'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Meet the Stars */}
        <section className="lg:col-span-5 bg-white rounded-[26px] border border-slate-200/90 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0D0E1E]">Meet the Stars</h2>
            <span className="text-xs font-semibold text-[#6C7CF8]">Featured Lineup</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-4 pt-1">
            {FEATURED_STARS.map((star) => (
              <div key={star.id} className="text-center group">
                <div className="w-16 h-16 mx-auto rounded-full p-0.5 bg-gradient-to-tr from-[#6C7CF8] to-[#6FE3B0] group-hover:scale-105 transition-transform">
                  <img
                    src={star.avatar}
                    alt={star.name}
                    className="w-full h-full rounded-full object-cover border-2 border-white"
                  />
                </div>
                <p className="text-xs font-bold text-[#0D0E1E] mt-2 truncate">{star.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{star.role}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Event Detail & Booking Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-[#0D0E1E]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl max-w-md w-full overflow-hidden animate-modal-pop">
            {/* Full-Bleed Photo Banner */}
            <div className="relative h-48 w-full">
              <img
                src={getEventPhoto(selectedEvent.event_code, selectedEvent.category)}
                alt={selectedEvent.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0E1E]/85 via-[#0D0E1E]/25 to-transparent" />

              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#0D0E1E] flex items-center justify-center absolute right-4 top-4 transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-4 left-5 right-5 text-white">
                <span className="px-2.5 py-0.5 rounded-full bg-[#6C7CF8] text-[11px] font-semibold capitalize">
                  {selectedEvent.category}
                </span>
                <h3 className="text-2xl font-extrabold mt-1.5 leading-tight">
                  {selectedEvent.name}
                </h3>
              </div>
            </div>

            {/* Detail Tiles */}
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-[#F5F6FA] rounded-2xl p-3">
                  <p className="text-[11px] text-slate-500 font-medium">Rating</p>
                  <p className="text-base font-extrabold text-[#0D0E1E] mt-0.5 flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    4.9
                  </p>
                </div>
                <div className="bg-[#F5F6FA] rounded-2xl p-3">
                  <p className="text-[11px] text-slate-500 font-medium">Joined</p>
                  <div className="flex items-center justify-center -space-x-1.5 mt-1">
                    {ATTENDEE_AVATARS.map((avatar, i) => (
                      <img
                        key={i}
                        src={avatar}
                        alt="Member"
                        className="w-5 h-5 rounded-full object-cover ring-1 ring-white"
                      />
                    ))}
                  </div>
                </div>
                <div className="bg-[#F5F6FA] rounded-2xl p-3">
                  <p className="text-[11px] text-slate-500 font-medium">Seats Left</p>
                  <p className="text-base font-extrabold text-[#0D0E1E] mt-0.5 flex items-center justify-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#6C7CF8]" />
                    {selectedEvent.seats_available}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-sm bg-[#F5F6FA] rounded-2xl p-3.5">
                <p className="flex items-center gap-2 font-semibold text-[#0D0E1E]">
                  <MapPin className="w-4 h-4 text-[#6C7CF8] shrink-0" />
                  {selectedEvent.venue}
                </p>
                <p className="flex items-center gap-2 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  {new Date(selectedEvent.date_time).toLocaleString()} • Hosted by{' '}
                  {getEventOrganizer(selectedEvent.category)}
                </p>
              </div>

              <form onSubmit={handleBookSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#0D0E1E]">Tickets</span>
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
                  {bookingLoading ? 'Confirming...' : 'Continue'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Success! Your E-Ticket Has Been Saved Modal (From Reference Screen) */}
      {confirmedBooking && (
        <div className="fixed inset-0 z-50 bg-[#0D0E1E]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] shadow-2xl max-w-sm w-full p-7 text-center animate-modal-pop space-y-5">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#6C7CF8]/15 text-[#6C7CF8] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-[#0D0E1E]">
                Success! Your E-Ticket Has Been Saved
              </h3>
              <p className="text-xs text-slate-500 mt-1.5">
                You can now access your digital pass anytime in E-Tickets.
              </p>
            </div>

            <div className="bg-[#F5F6FA] rounded-2xl p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Number</span>
                <span className="font-bold font-mono text-[#0D0E1E]">
                  ETB-{String(confirmedBooking.booking.id).padStart(5, '0')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Event Name</span>
                <span className="font-bold text-[#0D0E1E] truncate max-w-[170px]">
                  {confirmedBooking.event.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Event Date</span>
                <span className="font-bold text-[#0D0E1E]">
                  {new Date(confirmedBooking.event.date_time).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Paid</span>
                <span className="font-bold text-[#6C7CF8]">
                  ${confirmedBooking.booking.total_price.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmedBooking(null);
                  onGoToBookings();
                }}
                className="w-full py-3 rounded-full bg-[#0D0E1E] hover:bg-[#1e203d] text-white text-sm font-semibold transition cursor-pointer"
              >
                View My E-Ticket
              </button>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="w-full py-2.5 rounded-full text-slate-600 hover:text-[#0D0E1E] text-sm font-semibold transition cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
