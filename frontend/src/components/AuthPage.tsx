import React, { useState, useEffect } from 'react';
import { ArrowLeft, EnvelopeSimple, Lock, ShieldCheck, User as UserIcon } from '@phosphor-icons/react';
import { FullTicketLogo } from './icons/BrandMark';
import { api } from '../api/client';
import type { AuthResponse, UserRole } from '../types';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  onBack: () => void;
  onAuthSuccess: (auth: AuthResponse) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onBack,
  onAuthSuccess,
  onNotify,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, password, role });
      onNotify?.(
        mode === 'login' ? `Welcome back, ${data.user.name}!` : `Account created for ${data.user.name}!`,
        'success'
      );
      onAuthSuccess(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      setError(msg);
      onNotify?.(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#0D0E1E] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md animate-fade-up">
        {/* Top Back Bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#0D0E1E] hover:bg-slate-100 transition shadow-xs cursor-pointer"
            aria-label="Back to landing page"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <FullTicketLogo />

          <div className="w-10" />
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-[28px] shadow-xl shadow-slate-200/70 border border-slate-200/80 p-7 sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0D0E1E]">
              {mode === 'login' ? 'Welcome back.' : 'Create your pass.'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login'
                ? 'Sign in to view upcoming events and your E-Tickets.'
                : 'Join ticket to book seats in seconds.'}
            </p>
          </div>

          <div className="grid grid-cols-2 bg-[#F5F6FA] p-1.5 rounded-full mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-sm font-semibold rounded-full transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#0D0E1E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0D0E1E]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 text-sm font-semibold rounded-full transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#0D0E1E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0D0E1E]'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Feronica Chen"
                    className="w-full pl-11 pr-4 py-3 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C7CF8]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <EnvelopeSimple weight="duotone" className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C7CF8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full pl-11 pr-4 py-3 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C7CF8]"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Account Role
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full pl-11 pr-4 py-3 bg-[#F5F6FA] border border-slate-200 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C7CF8]"
                  >
                    <option value="user">Customer (Discover & Book Tickets)</option>
                    <option value="admin">Organizer / Admin (Manage Events)</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-full bg-[#0D0E1E] hover:bg-[#1e203d] disabled:opacity-60 text-white font-semibold text-sm shadow-md transition cursor-pointer"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Continue to Events'
                  : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
