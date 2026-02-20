import { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService.js';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getStats()
      .then(({ data }) => setStats(data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse text-slate-500">Loading dashboard...</div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-lg bg-red-50 text-red-700 p-4">
        {error || 'No data'}
      </div>
    );
  }

  const cards = [
    { label: 'Total employees', value: stats.totalEmployees, href: '/employees' },
    { label: 'Active employees', value: stats.activeEmployees },
    { label: 'Tasks assigned', value: stats.assignedTasks ?? stats.totalTasks },
    { label: 'Tasks completed', value: stats.completedTasks },
    { label: 'Completion rate', value: `${stats.completionRate}%` },
    {
      label: 'Avg productivity score',
      value: stats.averageProductivityScore ?? 0,
      sub: '/ 100',
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
          >
            {c.href ? (
              <Link to={c.href} className="block group">
                <p className="text-sm font-medium text-slate-500 mb-1">{c.label}</p>
                <p className="text-2xl font-bold text-slate-900 group-hover:text-primary-600">
                  {c.value}
                  {c.sub ?? ''}
                </p>
              </Link>
            ) : (
              <>
                <p className="text-sm font-medium text-slate-500 mb-1">{c.label}</p>
                <p className="text-2xl font-bold text-slate-900">
                  {c.value}
                  {c.sub ?? ''}
                </p>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Productivity overview</h2>
          <div className="h-48 flex items-end gap-2">
            <div
              className="flex-1 bg-primary-100 rounded-t min-h-[20%]"
              style={{
                height: `${Math.min(100, (stats.completionRate || 0) * 1.2)}%`,
              }}
              title="Completion rate"
            />
            <div
              className="flex-1 bg-primary-200 rounded-t min-h-[20%]"
              style={{
                height: `${Math.min(100, (stats.averageProductivityScore || 0) * 1.2)}%`,
              }}
              title="Avg productivity"
            />
          </div>
          <div className="flex gap-4 mt-2 text-xs text-slate-500">
            <span>Completion %</span>
            <span>Avg score</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Top 3 performers</h2>
          {stats.highPerformers?.length > 0 ? (
            <ul className="space-y-3">
              {stats.highPerformers.map((p, i) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-medium">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <p className="text-sm text-slate-500">{p.department}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-primary-600">
                    {p.productivityScore ?? 0}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 text-sm">No productivity data yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
