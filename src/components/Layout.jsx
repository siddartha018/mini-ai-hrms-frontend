import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const orgNav = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/employees', label: 'Employees' },
  { to: '/tasks', label: 'Tasks' },
];

const employeeNav = [
  { to: '/me/tasks', label: 'My Tasks' },
  { to: '/me/profile', label: 'My Profile' },
];

export default function Layout() {
  const { user, userType, logout } = useAuth();
  const navigate = useNavigate();
  const nav = userType === 'employee' ? employeeNav : orgNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <h1 className="text-lg font-semibold text-primary-600">Mini AI-HRMS</h1>
            <nav className="flex items-center gap-1">
              {nav.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600">{user?.name}</span>
              {userType === 'employee' && user?.organizationName && (
                <span className="text-xs text-slate-400">({user.organizationName})</span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm text-slate-500 hover:text-slate-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
