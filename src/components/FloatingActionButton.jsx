import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function FloatingActionButton({ userType }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const isAdmin = userType !== 'employee';

  const actions = isAdmin
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: '▣' },
        { to: '/tasks', label: 'Tasks', icon: '◎' },
        { to: '/tasks?openCreate=1', label: 'Create task', icon: '+' },
        { to: '/employees', label: 'Employees', icon: '◇' },
      ]
    : [
        { to: '/me/tasks', label: 'My Tasks', icon: '◎' },
        { to: '/me/profile', label: 'My Profile', icon: '◇' },
      ];

  return (
    <div className="fixed bottom-6 right-6 z-50" ref={menuRef}>
      {open && (
        <div className="absolute bottom-14 right-0 flex min-w-[160px] flex-col gap-1 rounded-lg border border-stone-200 bg-white py-2 shadow-lg animate-fade-in-up">
          {actions.map((a) => (
            <Link
              key={a.to}
              to={a.to}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-stone-50"
              onClick={() => setOpen(false)}
            >
              <span className="text-ink-muted" aria-hidden>{a.icon}</span>
              {a.label}
            </Link>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg transition-all hover:bg-primary-700 hover:shadow-xl active:scale-95"
        aria-label={open ? 'Close menu' : 'Quick actions'}
      >
        <span className="text-xl font-bold" aria-hidden>
          {open ? '×' : '+'}
        </span>
      </button>
    </div>
  );
}
