import React from 'react';
import { Calendar, Clock, MapPin, Ticket, XCircle } from 'lucide-react';
import { getEventOrganizer, getEventPhoto } from '../data/catalogMeta';

export interface ETicketCardProps {
  orderId: string;
  eventCode: string;
  eventName: string;
  category: string;
  venue: string;
  dateTime: string;
  tickets: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  canCancel?: boolean;
  cancelling?: boolean;
  onCancel?: () => void;
  compact?: boolean;
}

const BAR_WIDTHS = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1];

export const ETicketCard: React.FC<ETicketCardProps> = ({
  orderId,
  eventCode,
  eventName,
  category,
  venue,
  dateTime,
  tickets,
  totalPrice,
  status,
  canCancel = false,
  cancelling = false,
  onCancel,
  compact = false,
}) => {
  const dt = new Date(dateTime);
  const dateStr = dt.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timeStr = dt.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const isConfirmed = status === 'confirmed';
  const photoUrl = getEventPhoto(eventCode, category);
  const organizer = getEventOrganizer(category);

  return (
    <div
      className={`rounded-[26px] overflow-hidden shadow-lg transition-all duration-300 ${
        isConfirmed
          ? 'bg-[#6C7CF8] text-white shadow-[#6C7CF8]/25'
          : 'bg-slate-200 text-slate-600 shadow-slate-300/30'
      }`}
    >
      {/* Top Photo Banner inside E-Ticket */}
      <div className={compact ? 'p-4 pb-0' : 'p-5 pb-0'}>
        <div className="relative h-36 w-full rounded-2xl overflow-hidden bg-black/15">
          <img
            src={photoUrl}
            alt={eventName}
            className={`w-full h-full object-cover ${!isConfirmed ? 'grayscale opacity-70' : ''}`}
          />
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize backdrop-blur-md ${
              isConfirmed ? 'bg-[#0D0E1E]/75 text-white' : 'bg-slate-800/75 text-white'
            }`}
          >
            {category} • {status}
          </span>
        </div>
      </div>

      {/* Event Details */}
      <div className={compact ? 'p-5 pb-4' : 'p-6 pb-5'}>
        <p className={`text-xs font-medium ${isConfirmed ? 'text-white/75' : 'text-slate-500'}`}>
          {organizer}
        </p>
        <h3 className={`${compact ? 'text-lg' : 'text-xl'} font-bold tracking-tight mt-0.5 mb-4`}>
          {eventName}
        </h3>

        <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
          <div>
            <p className={`text-[11px] uppercase tracking-wider ${isConfirmed ? 'text-white/70' : 'text-slate-500'}`}>
              Date
            </p>
            <p className="font-semibold flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3.5 h-3.5 opacity-80" />
              {dateStr}
            </p>
          </div>
          <div>
            <p className={`text-[11px] uppercase tracking-wider ${isConfirmed ? 'text-white/70' : 'text-slate-500'}`}>
              Time
            </p>
            <p className="font-semibold flex items-center gap-1.5 mt-0.5">
              <Clock className="w-3.5 h-3.5 opacity-80" />
              {timeStr}
            </p>
          </div>
          <div>
            <p className={`text-[11px] uppercase tracking-wider ${isConfirmed ? 'text-white/70' : 'text-slate-500'}`}>
              Check In Type
            </p>
            <p className="font-semibold flex items-center gap-1.5 mt-0.5">
              <Ticket className="w-3.5 h-3.5 opacity-80" />
              {tickets} Pass{tickets > 1 ? 'es' : ''} (${totalPrice.toFixed(2)})
            </p>
          </div>
          <div>
            <p className={`text-[11px] uppercase tracking-wider ${isConfirmed ? 'text-white/70' : 'text-slate-500'}`}>
              Order ID
            </p>
            <p className="font-semibold font-mono mt-0.5">{orderId}</p>
          </div>
        </div>

        <div className="mt-4">
          <p className={`text-[11px] uppercase tracking-wider ${isConfirmed ? 'text-white/70' : 'text-slate-500'}`}>
            Place
          </p>
          <p className="font-semibold flex items-center gap-1.5 mt-0.5 text-sm">
            <MapPin className="w-3.5 h-3.5 opacity-80 shrink-0" />
            <span className="truncate">{venue}</span>
          </p>
        </div>
      </div>

      {/* Perforated Divider */}
      <div className="relative px-6 py-2">
        <div className="ticket-notch-left" />
        <div className="ticket-notch-right" />
        <div
          className={`border-t-2 border-dashed ${
            isConfirmed ? 'border-white/35' : 'border-slate-400/50'
          }`}
        />
      </div>

      {/* Barcode + Action Footer */}
      <div className={compact ? 'px-5 pb-5 pt-2' : 'px-6 pb-6 pt-3'}>
        <div
          className={`rounded-xl p-3 flex items-center justify-center gap-[3px] ${
            isConfirmed ? 'bg-white' : 'bg-white/70'
          }`}
          aria-label={`Ticket barcode ${orderId}`}
        >
          {BAR_WIDTHS.map((w, idx) => (
            <span
              key={idx}
              className="bg-[#0D0E1E] inline-block h-10 rounded-[1px]"
              style={{ width: `${w * 2}px`, opacity: idx % 7 === 0 ? 0.85 : 1 }}
            />
          ))}
        </div>

        {canCancel && onCancel && (
          <button
            type="button"
            disabled={cancelling}
            onClick={onCancel}
            className="mt-4 w-full py-2.5 rounded-full bg-[#0D0E1E] hover:bg-[#1b1d36] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <XCircle className="w-4 h-4" />
            {cancelling ? 'Cancelling...' : 'Cancel Booking'}
          </button>
        )}
      </div>
    </div>
  );
};
