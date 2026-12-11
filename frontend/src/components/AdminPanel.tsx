import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Armchair } from 'lucide-react';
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
    <div className="space-y-8">
      {/* Create / Update Event Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {editingId !== null ? 'Edit Event' : 'Create New Event'}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Event Code</label>
            <input
              type="text"
              required
              value={form.event_code}
              onChange={(e) => setForm({ ...form, event_code: e.target.value })}
              placeholder="CON-2026-01"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Event Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Summer Music Fest"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Venue</label>
            <input
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="City Arena"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Date & Time</label>
            <input
              type="datetime-local"
              required
              value={form.date_time}
              onChange={(e) => setForm({ ...form, date_time: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Price ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.ticket_price}
                onChange={(e) => setForm({ ...form, ticket_price: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Seats</label>
              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.seats_available}
                onChange={(e) => setForm({ ...form, seats_available: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <Plus className="w-4 h-4" />
          {editingId !== null ? 'Update Event' : 'Create Event'}
        </button>
      </form>

      {/* Manage Events Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="font-bold text-slate-900">All Events ({events.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Add Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{ev.event_code}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{ev.name}</p>
                    <p className="text-xs text-slate-500">{ev.venue} • {ev.category}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {new Date(ev.date_time).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium">${ev.ticket_price.toFixed(2)}</td>
                  <td className="px-4 py-3 font-medium">{ev.seats_available}</td>
                  <td className="px-4 py-3">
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
                        className="w-16 px-2 py-1 border border-slate-300 rounded text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSeats(ev.id)}
                        className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded cursor-pointer"
                        title="Add seats"
                      >
                        <Armchair className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(ev)}
                        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ev.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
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
