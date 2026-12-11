import { useState, useCallback } from 'react';
import { CalendarDots, GearSix, House, ShieldCheck, SignOut, Ticket } from '@phosphor-icons/react';
import { BrandMark } from './components/icons/BrandMark';
import type { AuthResponse, User } from './types';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { EventsDashboard } from './components/EventsDashboard';
import { MyBookingsPage } from './components/MyBookingsPage';
import { AdminPanel } from './components/AdminPanel';
import { ProfileSettingsPage } from './components/ProfileSettingsPage';

type Tab = 'events' | 'bookings' | 'admin' | 'profile';
type UnauthView = 'landing' | 'login' | 'register';

export function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('etbs_token'));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('etbs_user');
    return raw ? (JSON.parse(raw) as User) : null;
  });
  const [unauthView, setUnauthView] = useState<UnauthView>('landing');
  const [activeTab, setActiveTab] = useState<Tab>('events');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const notify = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((current) => (current?.msg === msg ? null : current));
    }, 4000);
  }, []);

  const handleAuthSuccess = (auth: AuthResponse) => {
    localStorage.setItem('etbs_token', auth.token);
    localStorage.setItem('etbs_user', JSON.stringify(auth.user));
    setToken(auth.token);
    setUser(auth.user);
    setActiveTab('events');
  };

  const handleLogout = () => {
    localStorage.removeItem('etbs_token');
    localStorage.removeItem('etbs_user');
    setToken(null);
    setUser(null);
    setUnauthView('landing');
  };

  if (!token || !user) {
    if (unauthView === 'landing') {
      return <LandingPage onGetStarted={(mode) => setUnauthView(mode)} />;
    }
    return (
      <AuthPage
        initialMode={unauthView}
        onBack={() => setUnauthView('landing')}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#0D0E1E] pb-24 md:pb-10">
      {/* Desktop & Mobile Top Header */}
      <header className="bg-[#F5F6FA]/90 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#6C7CF8] text-white flex items-center justify-center shadow-xs">
              <BrandMark className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">EventPass</span>
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white p-1.5 rounded-full border border-slate-200/80 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'events'
                  ? 'bg-[#0D0E1E] text-white'
                  : 'text-slate-600 hover:text-[#0D0E1E]'
              }`}
            >
              <CalendarDots weight={activeTab === 'events' ? 'fill' : 'duotone'} className="w-4 h-4" />
              Events
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-[#0D0E1E] text-white'
                  : 'text-slate-600 hover:text-[#0D0E1E]'
              }`}
            >
              <Ticket weight={activeTab === 'bookings' ? 'fill' : 'duotone'} className="w-4 h-4" />
              E-Tickets
            </button>

            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-[#0D0E1E] text-white'
                    : 'text-slate-600 hover:text-[#0D0E1E]'
                }`}
              >
                <ShieldCheck weight={activeTab === 'admin' ? 'fill' : 'duotone'} className="w-4 h-4" />
                Admin
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#0D0E1E] text-white'
                  : 'text-slate-600 hover:text-[#0D0E1E]'
              }`}
            >
              <GearSix weight={activeTab === 'profile' ? 'fill' : 'duotone'} className="w-4 h-4" />
              Settings
            </button>
          </nav>

          {/* User Avatar & Logout */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-[#6C7CF8] text-white font-bold text-sm flex items-center justify-center shadow-xs">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-[#0D0E1E] leading-tight">{user.name}</p>
                <p className="text-[11px] text-slate-500 capitalize">{user.role}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center transition cursor-pointer"
              title="Sign Out"
            >
              <SignOut weight="duotone" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
        {activeTab === 'events' && (
          <EventsDashboard
            token={token}
            userName={user.name}
            onNotify={notify}
            onGoToBookings={() => setActiveTab('bookings')}
          />
        )}
        {activeTab === 'bookings' && <MyBookingsPage token={token} onNotify={notify} />}
        {activeTab === 'admin' && user.role === 'admin' && (
          <AdminPanel token={token} onNotify={notify} />
        )}
        {activeTab === 'profile' && (
          <ProfileSettingsPage user={user} onLogout={handleLogout} onNotify={notify} />
        )}
      </main>

      {/* Mobile Floating Pill Bottom Dock (4-icon layout matching Reference UI) */}
      <div className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
        <div className="bg-[#0D0E1E] text-white px-3 py-2 rounded-full shadow-2xl flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            className={`p-3 rounded-full transition cursor-pointer ${
              activeTab === 'events' ? 'bg-white text-[#0D0E1E]' : 'text-white/70 hover:text-white'
            }`}
            aria-label="Events"
          >
            <House weight={activeTab === 'events' ? 'fill' : 'regular'} className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`p-3 rounded-full transition cursor-pointer ${
              activeTab === 'bookings'
                ? 'bg-white text-[#0D0E1E]'
                : 'text-white/70 hover:text-white'
            }`}
            aria-label="E-Tickets"
          >
            <Ticket weight={activeTab === 'bookings' ? 'fill' : 'regular'} className="w-5 h-5" />
          </button>

          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`p-3 rounded-full transition cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-white text-[#0D0E1E]'
                  : 'text-white/70 hover:text-white'
              }`}
              aria-label="Admin"
            >
              <ShieldCheck weight={activeTab === 'admin' ? 'fill' : 'regular'} className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`p-3 rounded-full transition cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-white text-[#0D0E1E]'
                : 'text-white/70 hover:text-white'
            }`}
            aria-label="Settings"
          >
            <GearSix weight={activeTab === 'profile' ? 'fill' : 'regular'} className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 right-5 z-50 animate-fade-up">
          <div
            className={`px-5 py-3 rounded-full shadow-xl text-sm font-semibold text-white ${
              toast.type === 'success' ? 'bg-[#0D0E1E]' : 'bg-red-600'
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
