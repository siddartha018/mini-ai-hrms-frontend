import { useState, useEffect } from 'react';
import { dashboardService } from '../services/dashboardService.js';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getStats()
      .then((res) => {
        const data = res.data?.data ?? res.data;
        setStats(data && typeof data === 'object' ? data : null);
      })
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  const s = stats || {};
  const totalEmployees = s.totalEmployees ?? 0;
  const activeEmployees = s.activeEmployees ?? 0;
  const assignedTasks = s.assignedTasks ?? s.totalTasks ?? 0;
  const completedTasks = s.completedTasks ?? 0;
  const completionRate = s.completionRate ?? 0;
  const avgScore = s.averageProductivityScore ?? 0;
  const highPerformers = Array.isArray(s.highPerformers) ? s.highPerformers : [];

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="page-title">Dashboard</h1>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total employees', value: totalEmployees, href: '/employees' },
    { label: 'Active employees', value: activeEmployees },
    { label: 'Tasks assigned', value: assignedTasks },
    { label: 'Tasks completed', value: completedTasks },
    { label: 'Completion rate', value: `${completionRate}%` },
    { label: 'Avg productivity score', value: avgScore, sub: '/ 100' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of your organization</p>
      </div>

      {/* Key metrics */}
      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-ink">Key metrics</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((c) => (
            <div key={c.label}>
              {c.href ? (
                <Link to={c.href} className="block group">
                  <Card className="card-hover h-full border-stone-200 bg-white">
                    <CardContent className="p-6">
                      <p className="text-sm font-semibold text-stone-600">{c.label}</p>
                      <p className="mt-1 font-display text-2xl font-bold tracking-tight text-stone-900 group-hover:text-primary-600">
                        {c.value}
                        {c.sub ?? ''}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ) : (
                <Card className="h-full border-stone-200 bg-white">
                  <CardContent className="p-6">
                    <p className="text-sm font-semibold text-stone-600">{c.label}</p>
                    <p className="mt-1 font-display text-2xl font-bold tracking-tight text-stone-900">
                      {c.value}
                      {c.sub ?? ''}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Analytics */}
      <section>
        <h2 className="mb-4 font-display text-lg font-semibold text-ink">Analytics</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="border-stone-200 bg-white">
            <CardHeader>
              <CardTitle>Productivity overview</CardTitle>
              <p className="card-description">Completion rate vs average score</p>
            </CardHeader>
            <CardContent>
              <div className="flex h-52 items-end gap-4">
                <div className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t bg-primary-500 transition-all"
                    style={{
                      height: `${Math.max(8, Math.min(100, (completionRate || 0) * 1.2))}%`,
                    }}
                    title={`Completion: ${completionRate}%`}
                  />
                  <span className="text-xs font-semibold text-stone-600">
                    {completionRate}%
                  </span>
                  <span className="text-xs text-stone-500">Completion</span>
                </div>
                <div className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t bg-primary-600 transition-all"
                    style={{
                      height: `${Math.max(8, Math.min(100, (avgScore || 0) * 1.2))}%`,
                    }}
                    title={`Avg score: ${avgScore}`}
                  />
                  <span className="text-xs font-semibold text-stone-600">{avgScore}</span>
                  <span className="text-xs text-stone-500">Avg score</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-stone-200 bg-white">
            <CardHeader>
              <CardTitle>Top performers</CardTitle>
              <p className="card-description">By productivity score</p>
            </CardHeader>
            <CardContent>
              {highPerformers.length > 0 ? (
                <ul className="space-y-3">
                  {highPerformers.map((p, i) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between border-b border-stone-100 py-3 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 font-display text-sm font-bold text-primary-700">
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-stone-900">{p.name}</p>
                          <p className="text-sm text-stone-600">{p.department}</p>
                        </div>
                      </div>
                      <span className="font-display font-bold text-primary-600">
                        {p.productivityScore ?? 0}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-4 text-sm text-stone-600">No productivity data yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
