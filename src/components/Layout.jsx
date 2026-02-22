import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import FloatingActionButton from './FloatingActionButton.jsx';

const orgNav = [
  { to: '/dashboard', label: 'Dashboard', icon: '▣' },
  { to: '/employees', label: 'Employees', icon: '◇' },
  { to: '/tasks', label: 'Tasks', icon: '◎' },
];

const employeeNav = [
  { to: '/me/tasks', label: 'My Tasks', icon: '◎' },
  { to: '/me/profile', label: 'My Profile', icon: '◇' },
];

export default function Layout() {
  const { user, userType, logout } = useAuth();
  const navigate = useNavigate();
  const nav = userType === 'employee' ? employeeNav : orgNav;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar — hidden on small screens */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-stone-200/80 bg-surface-elevated shadow-soft lg:flex">
        <div className="flex h-14 items-center border-b border-stone-100 px-4">
          <NavLink
            to="/"
            className="font-display text-lg font-bold tracking-tight text-primary-600"
          >
            Mini AI-HRMS
          </NavLink>
        </div>
        <nav className="flex-1 space-y-0.5 p-3">
          {nav.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-ink-muted hover:bg-stone-100 hover:text-ink'
                }`
              }
            >
              <span className="text-stone-400" aria-hidden>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-stone-100 p-3">
          <div className="rounded-lg bg-stone-50 px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
            {userType === 'employee' && user?.organizationName && (
              <p className="truncate text-xs text-ink-muted">{user.organizationName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-ink-muted transition-colors hover:bg-stone-100 hover:text-ink"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Top bar — visible on small screens only */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between border-b border-stone-200/80 bg-surface-elevated px-4 shadow-soft lg:hidden">
        <NavLink
          to="/"
          className="font-display text-lg font-bold tracking-tight text-primary-600"
        >
          Mini AI-HRMS
        </NavLink>
        <nav className="flex gap-1">
          {nav.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `rounded-md px-2 py-1.5 text-sm font-semibold ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-ink-muted hover:bg-stone-100 hover:text-ink'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span className="max-w-[80px] truncate text-xs text-ink-muted">{user?.name}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm font-semibold text-ink-muted hover:text-ink"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 pt-14 lg:pl-60 lg:pt-0">
        <div className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      {/* Floating action button (bottom-right quick actions) */}
      <FloatingActionButton userType={userType} />
    </div>
  );
}
