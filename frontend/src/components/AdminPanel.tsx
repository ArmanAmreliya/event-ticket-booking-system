import React, { useState, useEffect, useCallback } from 'react';
import { Armchair, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import type { EventItem } from '../types';

interface AdminPanelProps {
  token: string;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const emptyForm = {
  event_code: '',
  name: '',
  venue: '',
  category: 'concert',
  date_time: '',
  ticket_price: '50',
  seats_available: '100',
};

export const AdminPanel: React.FC<AdminPanelProps> = ({ token, onNotify }) => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [seatInputs, setSeatInputs] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = useCallback(async () => {
    try {
      const data = await api.searchEvents(token, {});
      setEvents(data);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to load events', 'error');
    }
  }, [token, onNotify]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        event_code: form.event_code.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category,
        date_time: new Date(form.date_time).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
      };

      if (editingId !== null) {
        await api.updateEvent(token, editingId, payload);
        onNotify('Event updated successfully.', 'success');
      } else {
        await api.createEvent(token, payload);
        onNotify('Event created successfully.', 'success');
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadEvents();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    const localDate = new Date(ev.date_time);
    const tzOffset = localDate.getTimezoneOffset() * 60000;
    const formatted = new Date(localDate.getTime() - tzOffset).toISOString().slice(0, 16);

    setForm({
      event_code: ev.event_code,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      date_time: formatted,
      ticket_price: String(ev.ticket_price),
      seats_available: String(ev.seats_available),
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteEvent(token, id);
      onNotify('Event deleted.', 'success');
      await loadEvents();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const handleAddSeats = async (id: number) => {
    const seats = Number(seatInputs[id]);
    if (!Number.isInteger(seats) || seats <= 0) {
      onNotify('Enter a positive whole number of seats', 'error');
      return;
    }
    try {
      await api.addSeats(token, id, seats);
      onNotify(`Added ${seats} seats.`, 'success');
      setSeatInputs((prev) => ({ ...prev, [id]: '' }));
      await loadEvents();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to add seats', 'error');
    }
  };

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <p className="text-sm font-medium text-slate-500">Organizer Workspace</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0D0E1E]">Admin Studio</h1>
      </div>

      {/* Create / Update Event Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[26px] border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0D0E1E]">
            {editingId !== null ? 'Edit Event' : 'Publish New Event'}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-[#0D0E1E] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Event Code
            </label>
            <input
              type="text"
              required
              value={form.event_code}
              onChange={(e) => setForm({ ...form, event_code: e.target.value })}
              placeholder="CON-2026-01"
              className="w-full px-4 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Event Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Summer Music Festival"
              className="w-full px-4 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Venue
            </label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Golden Gate Pavilion"
              className="w-full px-4 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Date & Time
            </label>
            <input
              type="datetime-local"
              required
              value={form.date_time}
              onChange={(e) => setForm({ ...form, date_time: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Price ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.ticket_price}
                onChange={(e) => setForm({ ...form, ticket_price: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Seats
              </label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.seats_available}
                onChange={(e) => setForm({ ...form, seats_available: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:ring-2 focus:ring-[#6C7CF8] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-full bg-[#0D0E1E] hover:bg-[#1e203d] text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-60 transition"
        >
          <Plus className="w-4 h-4" />
          {editingId !== null ? 'Update Event' : 'Create Event'}
        </button>
      </form>

      {/* Manage Events Table */}
      <div className="bg-white rounded-[26px] border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-[#0D0E1E]">Manage Events</h3>
          <span className="text-xs font-semibold text-[#6C7CF8]">{events.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F6FA] text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Code</th>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Seats</th>
                <th className="px-5 py-3.5">Add Seats</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F5F6FA]/60 transition">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{ev.event_code}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-[#0D0E1E]">{ev.name}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {ev.venue} • {ev.category}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 text-xs">
                    {new Date(ev.date_time).toLocaleString()}
                  </td>
                  <td className="px-5 py-3.5 font-bold">${ev.ticket_price.toFixed(2)}</td>
                  <td className="px-5 py-3.5 font-bold">{ev.seats_available}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={seatInputs[ev.id] || ''}
                        onChange={(e) =>
                          setSeatInputs((prev) => ({ ...prev, [ev.id]: e.target.value }))
                        }
                        placeholder="+50"
                        className="w-16 px-2.5 py-1.5 bg-[#F5F6FA] border border-slate-200 rounded-xl text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSeats(ev.id)}
                        className="p-2 bg-[#6FE3B0]/30 text-[#0D0E1E] hover:bg-[#6FE3B0]/50 rounded-xl cursor-pointer transition"
                        title="Add seats"
                      >
                        <Armchair className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(ev)}
                        className="p-2 text-[#6C7CF8] hover:bg-[#6C7CF8]/10 rounded-xl cursor-pointer transition"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-xl cursor-pointer transition"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
