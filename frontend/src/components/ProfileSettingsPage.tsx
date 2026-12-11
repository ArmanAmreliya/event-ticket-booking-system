import React, { useState } from 'react';
import { Bell, Calendar, HelpCircle, LogOut, MapPin, Shield, User as UserIcon } from 'lucide-react';
import type { User } from '../types';
import { CITIES } from '../data/catalogMeta';

interface ProfileSettingsPageProps {
  user: User;
  onLogout: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const ProfileSettingsPage: React.FC<ProfileSettingsPageProps> = ({
  user,
  onLogout,
  onNotify,
}) => {
  const [primaryCity, setPrimaryCity] = useState(
    () => localStorage.getItem('etbs_city') || 'San Francisco'
  );
  const [calendarSync, setCalendarSync] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const handleCityChange = (city: string) => {
    setPrimaryCity(city);
    localStorage.setItem('etbs_city', city);
    onNotify(`Primary city updated to ${city}`, 'success');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div>
        <p className="text-sm font-medium text-slate-500">Account & Preferences</p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0D0E1E]">Profile</h1>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white rounded-[26px] border border-slate-200/90 p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#6C7CF8] to-[#6FE3B0] p-1 shrink-0">
          <div className="w-full h-full rounded-full bg-[#0D0E1E] text-white font-extrabold text-2xl flex items-center justify-center">
            {user.name.charAt(0).toUpperCase()}
          </div>
        </div>
        <div className="text-center sm:text-left flex-1">
          <h2 className="text-xl font-extrabold text-[#0D0E1E]">Hi, {user.name}!</h2>
          <p className="text-sm text-slate-500">{user.email}</p>
          <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-[#6C7CF8]/15 text-[#6C7CF8] text-xs font-bold capitalize">
            <Shield className="w-3.5 h-3.5" />
            {user.role} Account
          </span>
        </div>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-[26px] border border-slate-200/90 p-6 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Personal Information
        </h3>
        <div className="divide-y divide-slate-100 text-sm">
          <div className="py-3 flex items-center justify-between">
            <span className="text-slate-500 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-slate-400" />
              Name
            </span>
            <span className="font-semibold text-[#0D0E1E]">{user.name}</span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <span className="text-slate-500 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              Primary City
            </span>
            <select
              value={primaryCity}
              onChange={(e) => handleCityChange(e.target.value)}
              className="font-semibold text-[#6C7CF8] bg-transparent focus:outline-none cursor-pointer"
            >
              {CITIES.filter((c) => c !== 'All Cities').map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* General Settings */}
      <div className="bg-white rounded-[26px] border border-slate-200/90 p-6 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          General Settings
        </h3>

        <div className="divide-y divide-slate-100 text-sm">
          <div className="py-3.5 flex items-center justify-between">
            <span className="font-medium text-[#0D0E1E] flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-[#6C7CF8]" />
              Access to Calendar
            </span>
            <button
              type="button"
              onClick={() => setCalendarSync((v) => !v)}
              className={`w-11 h-6 rounded-full transition p-0.5 cursor-pointer ${
                calendarSync ? 'bg-[#6C7CF8]' : 'bg-slate-300'
              }`}
              aria-label="Toggle calendar access"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  calendarSync ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between">
            <span className="font-medium text-[#0D0E1E] flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#6C7CF8]" />
              Event Reminders
            </span>
            <button
              type="button"
              onClick={() => setEmailAlerts((v) => !v)}
              className={`w-11 h-6 rounded-full transition p-0.5 cursor-pointer ${
                emailAlerts ? 'bg-[#6C7CF8]' : 'bg-slate-300'
              }`}
              aria-label="Toggle event reminders"
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  emailAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between text-slate-600">
            <span className="font-medium flex items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-slate-400" />
              Help Center
            </span>
            <span className="text-xs text-slate-400">support@eventpass.local</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="w-full py-3.5 rounded-full bg-[#0D0E1E] hover:bg-[#1e203d] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  );
};
