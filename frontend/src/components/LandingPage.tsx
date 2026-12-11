import React from 'react';
import { ArrowRight, CalendarCheck, ShieldCheck, Sparkle, Ticket } from '@phosphor-icons/react';
import { ETicketCard } from './ETicketCard';
import { BrandMark } from './icons/BrandMark';

interface LandingPageProps {
  onGetStarted: (mode: 'login' | 'register') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#0D0E1E] flex flex-col">
      {/* Top Editorial Navigation */}
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-[#6C7CF8] text-white flex items-center justify-center shadow-sm">
            <BrandMark className="w-6 h-6" />
          </div>
          <span className="font-bold text-xl tracking-tight">EventPass</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onGetStarted('login')}
            className="px-4 py-2 text-sm font-semibold text-[#0D0E1E] hover:text-[#6C7CF8] transition cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onGetStarted('register')}
            className="px-5 py-2.5 rounded-full bg-[#0D0E1E] hover:bg-[#1d1f3a] text-white text-sm font-semibold transition shadow-sm cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-7 space-y-7 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs">
            <Sparkle weight="duotone" className="w-4 h-4 text-[#6C7CF8]" />
            Instant E-Tickets • Live Seat Availability
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0D0E1E]">
            Find your next{' '}
            <span className="text-[#6C7CF8]">unforgettable</span>{' '}
            event.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            Discover concerts, conferences, sports, and theatre near you. Reserve seats in
            seconds, carry scannable E-Tickets in your pocket, and cancel anytime before
            showtime.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onGetStarted('register')}
              className="px-7 py-3.5 rounded-full bg-[#0D0E1E] hover:bg-[#1e203d] text-white font-semibold text-sm sm:text-base inline-flex items-center gap-2.5 shadow-lg shadow-[#0D0E1E]/15 transition cursor-pointer"
            >
              Explore Events
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onGetStarted('login')}
              className="px-7 py-3.5 rounded-full bg-white hover:bg-slate-100 text-[#0D0E1E] border border-slate-200 font-semibold text-sm sm:text-base transition cursor-pointer"
            >
              I Have an Account
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
              <Ticket weight="duotone" className="w-6 h-6 text-[#6C7CF8] mb-2" />
              <p className="font-bold text-sm">Instant E-Tickets</p>
              <p className="text-xs text-slate-500 mt-1">
                Digital passes with order IDs & live seat lock.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
              <CalendarCheck weight="duotone" className="w-6 h-6 text-[#45C996] mb-2" />
              <p className="font-bold text-sm">Flexible Cancels</p>
              <p className="text-xs text-slate-500 mt-1">
                Cancel before the event starts and restore seats.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
              <ShieldCheck weight="duotone" className="w-6 h-6 text-[#0D0E1E] mb-2" />
              <p className="font-bold text-sm">Admin Studio</p>
              <p className="text-xs text-slate-500 mt-1">
                Create events, update pricing, and add seats.
              </p>
            </div>
          </div>
        </div>

        {/* Right Preview Card (Exact Reference E-Ticket Aesthetic) */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end animate-fade-up">
          <div className="w-full max-w-sm space-y-4">
            <div className="animate-float">
              <ETicketCard
                orderId="GBD99763JS"
                eventCode="MUS-2026-01"
                eventName="Groove Beats Day Fest"
                category="concert"
                venue="Golden Gate Pavilion, San Francisco"
                dateTime={new Date(Date.now() + 14 * 86400000).toISOString()}
                tickets={2}
                totalPrice={150}
                status="confirmed"
                compact
              />
            </div>

            {/* Secondary Mint Card Preview */}
            <div className="bg-gradient-to-r from-[#6BE3B0] to-[#57D4A1] text-[#0D0E1E] rounded-2xl p-4 shadow-md flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#0D0E1E] text-white flex flex-col items-center justify-center text-xs font-bold leading-tight">
                  <span>25</span>
                  <span className="text-[10px] font-normal opacity-80">Sept</span>
                </div>
                <div>
                  <p className="text-[11px] font-medium opacity-75">Visionary Arts Group</p>
                  <p className="font-bold text-sm">Spring Art Extravaganza</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/70 text-xs font-bold">$45</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
