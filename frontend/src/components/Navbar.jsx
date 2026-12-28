import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Logo } from './Logo.jsx';

export function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-50 text-[#4F46E5]'
        : 'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]'
    }`;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      showToast('Logged out successfully.');
      navigate('/login', { replace: true });
    } catch {
      showToast('Could not log out. Please try again.', 'error');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#FFFFFF]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <NavLink to="/resources" aria-label="PathPilot home">
            <Logo />
          </NavLink>
          <nav className="flex items-center gap-1" aria-label="Main navigation">
            <NavLink to="/resources" className={linkClass}>
              Resources
            </NavLink>
            <NavLink to="/progress" className={linkClass}>
              My Progress
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-[#4F46E5]"
              aria-hidden="true"
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'S'}
            </span>
            <span className="max-w-[160px] truncate text-sm font-medium text-[#0F172A]">
              {user?.name}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="cursor-pointer rounded-lg border border-slate-200 bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      </div>
    </header>
  );
}
