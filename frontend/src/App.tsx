import { useState, useCallback } from 'react';
import { Ticket, CalendarDays, BookmarkCheck, Shield, LogOut } from 'lucide-react';
import type { AuthResponse, User } from './types';
import { AuthPage } from './components/AuthPage';
import { EventsDashboard } from './components/EventsDashboard';
import { MyBookingsPage } from './components/MyBookingsPage';
import { AdminPanel } from './components/AdminPanel';

type Tab = 'events' | 'bookings' | 'admin';

export function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('etbs_token'));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('etbs_user');
    return raw ? (JSON.parse(raw) as User) : null;
  });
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
  };

  if (!token || !user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 text-white rounded-xl">
              <Ticket className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">EventPass</span>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'events'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span className="hidden sm:inline">Events</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === 'bookings'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <BookmarkCheck className="w-4 h-4" />
              <span className="hidden sm:inline">My Bookings</span>
            </button>

            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold text-slate-800 leading-tight">{user.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
              toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {activeTab === 'events' && <EventsDashboard token={token} onNotify={notify} />}
        {activeTab === 'bookings' && <MyBookingsPage token={token} onNotify={notify} />}
        {activeTab === 'admin' && user.role === 'admin' && (
          <AdminPanel token={token} onNotify={notify} />
        )}
      </main>
    </div>
  );
}

export default App;
