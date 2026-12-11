import { useState, useCallback } from 'react';
import {
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import {
  CalendarDots,
  CheckCircle,
  GearSix,
  House,
  ShieldCheck,
  SignOut,
  Ticket,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import type { AuthResponse, User } from './types';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { EventsDashboard } from './components/EventsDashboard';
import { MyBookingsPage } from './components/MyBookingsPage';
import { AdminPanel } from './components/AdminPanel';
import { ProfileSettingsPage } from './components/ProfileSettingsPage';
import { FullTicketLogo } from './components/icons/BrandMark';

interface AuthenticatedShellProps {
  user: User;
  onLogout: () => void;
  children: React.ReactNode;
}

function AuthenticatedShell({ user, onLogout, children }: AuthenticatedShellProps) {
  const navPillClass = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
      isActive ? 'bg-[#0D0E1E] text-white' : 'text-slate-600 hover:text-[#0D0E1E]'
    }`;

  const dockIconClass = ({ isActive }: { isActive: boolean }) =>
    `p-3 rounded-full transition cursor-pointer ${
      isActive ? 'bg-white text-[#0D0E1E]' : 'text-white/70 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#0D0E1E] pb-24 md:pb-10">
      {/* Top Header */}
      <header className="bg-[#F5F6FA]/90 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <Link to="/events" aria-label="Go to events">
            <FullTicketLogo />
          </Link>

          {/* Desktop Navigation Pills */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white p-1.5 rounded-full border border-slate-200/80 shadow-2xs">
            <NavLink to="/events" className={navPillClass}>
              {({ isActive }) => (
                <>
                  <CalendarDots weight={isActive ? 'fill' : 'duotone'} className="w-4 h-4" />
                  Events
                </>
              )}
            </NavLink>

            <NavLink to="/bookings" className={navPillClass}>
              {({ isActive }) => (
                <>
                  <Ticket weight={isActive ? 'fill' : 'duotone'} className="w-4 h-4" />
                  E-Tickets
                </>
              )}
            </NavLink>

            {user.role === 'admin' && (
              <NavLink to="/admin" className={navPillClass}>
                {({ isActive }) => (
                  <>
                    <ShieldCheck weight={isActive ? 'fill' : 'duotone'} className="w-4 h-4" />
                    Admin
                  </>
                )}
              </NavLink>
            )}

            <NavLink to="/settings" className={navPillClass}>
              {({ isActive }) => (
                <>
                  <GearSix weight={isActive ? 'fill' : 'duotone'} className="w-4 h-4" />
                  Settings
                </>
              )}
            </NavLink>
          </nav>

          {/* User Avatar & Logout */}
          <div className="flex items-center gap-3">
            <Link to="/settings" className="flex items-center gap-2.5 cursor-pointer">
              <div className="w-9 h-9 rounded-full bg-[#6C7CF8] text-white font-bold text-sm flex items-center justify-center shadow-xs">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-[#0D0E1E] leading-tight">{user.name}</p>
                <p className="text-[11px] text-slate-500 capitalize">{user.role}</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center transition cursor-pointer"
              title="Sign Out"
            >
              <SignOut weight="duotone" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7">{children}</main>

      {/* Mobile Floating Pill Bottom Dock */}
      <div className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
        <div className="bg-[#0D0E1E] text-white px-3 py-2 rounded-full shadow-2xl flex items-center gap-2">
          <NavLink to="/events" className={dockIconClass} aria-label="Events">
            {({ isActive }) => (
              <House weight={isActive ? 'fill' : 'regular'} className="w-5 h-5" />
            )}
          </NavLink>

          <NavLink to="/bookings" className={dockIconClass} aria-label="E-Tickets">
            {({ isActive }) => (
              <Ticket weight={isActive ? 'fill' : 'regular'} className="w-5 h-5" />
            )}
          </NavLink>

          {user.role === 'admin' && (
            <NavLink to="/admin" className={dockIconClass} aria-label="Admin">
              {({ isActive }) => (
                <ShieldCheck weight={isActive ? 'fill' : 'regular'} className="w-5 h-5" />
              )}
            </NavLink>
          )}

          <NavLink to="/settings" className={dockIconClass} aria-label="Settings">
            {({ isActive }) => (
              <GearSix weight={isActive ? 'fill' : 'regular'} className="w-5 h-5" />
            )}
          </NavLink>
        </div>
      </div>
    </div>
  );
}

export function App() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('etbs_token'));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('etbs_user');
    return raw ? (JSON.parse(raw) as User) : null;
  });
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
    navigate('/events', { replace: true });
  };

  const handleLogout = () => {
    localStorage.removeItem('etbs_token');
    localStorage.removeItem('etbs_user');
    setToken(null);
    setUser(null);
    navigate('/', { replace: true });
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/events" replace />
            ) : (
              <LandingPage onGetStarted={(mode) => navigate(`/${mode}`)} />
            )
          }
        />
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/events" replace />
            ) : (
              <AuthPage
                initialMode="login"
                onBack={() => navigate('/')}
                onAuthSuccess={handleAuthSuccess}
                onNotify={notify}
              />
            )
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to="/events" replace />
            ) : (
              <AuthPage
                initialMode="register"
                onBack={() => navigate('/')}
                onAuthSuccess={handleAuthSuccess}
                onNotify={notify}
              />
            )
          }
        />

        {/* Protected Routes */}
        <Route
          path="/events"
          element={
            isAuthenticated && token && user ? (
              <AuthenticatedShell user={user} onLogout={handleLogout}>
                <EventsDashboard
                  token={token}
                  userName={user.name}
                  onNotify={notify}
                  onGoToBookings={() => navigate('/bookings')}
                />
              </AuthenticatedShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/bookings"
          element={
            isAuthenticated && token && user ? (
              <AuthenticatedShell user={user} onLogout={handleLogout}>
                <MyBookingsPage token={token} onNotify={notify} />
              </AuthenticatedShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin"
          element={
            isAuthenticated && token && user ? (
              user.role === 'admin' ? (
                <AuthenticatedShell user={user} onLogout={handleLogout}>
                  <AdminPanel token={token} onNotify={notify} />
                </AuthenticatedShell>
              ) : (
                <Navigate to="/events" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/settings"
          element={
            isAuthenticated && token && user ? (
              <AuthenticatedShell user={user} onLogout={handleLogout}>
                <ProfileSettingsPage user={user} onLogout={handleLogout} onNotify={notify} />
              </AuthenticatedShell>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/events' : '/'} replace />}
        />
      </Routes>

      {/* Global Toast Notification (works on public & protected pages) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 right-5 z-50 max-w-sm animate-fade-up"
        >
          <div
            className={`px-4 py-3 rounded-2xl shadow-2xl text-sm font-semibold text-white flex items-center gap-2.5 ${
              toast.type === 'success' ? 'bg-[#0D0E1E]' : 'bg-red-600'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle weight="fill" className="w-5 h-5 text-[#6FE3B0] shrink-0" />
            ) : (
              <WarningCircle weight="fill" className="w-5 h-5 text-white shrink-0" />
            )}
            <span className="flex-1 leading-snug">{toast.msg}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="p-1 rounded-full hover:bg-white/15 transition cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
