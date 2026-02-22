import { useState, useEffect } from 'react';
import { meService } from '../services/meService.js';
import { useToast } from '../context/ToastContext.jsx';
import { STATUS_LABELS, PRIORITY_LABELS, TASK_STATUS } from '../utils/constants.js';
import KanbanBoard from '../components/KanbanBoard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Select } from '../components/ui/Select.jsx';

export default function MeTasks() {
  const { showToast } = useToast();
  const [list, setList] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [kanbanTasks, setKanbanTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('table'); // 'table' | 'kanban'

  const fetch = (page = 1, limit = 20) => {
    setLoading(true);
    meService
      .getTasks({ page, limit })
      .then(({ data }) =>
        setList({
          items: data.items,
          total: data.total,
          page: data.page,
          totalPages: data.totalPages,
        })
      )
      .catch(() => setError('Failed to load tasks'))
      .finally(() => setLoading(false));
  };

  const fetchKanban = () => {
    setLoading(true);
    meService
      .getTasks({ page: 1, limit: 100 })
      .then(({ data }) => setKanbanTasks(data.items || []))
      .catch(() => setError('Failed to load tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (view === 'table') fetch(list.page);
    else fetchKanban();
  }, [view]);

  const handleStatusChange = (task, newStatus) => {
    meService
      .updateTaskStatus(task.id, newStatus)
      .then(() => {
        showToast('Status updated');
        if (view === 'kanban') {
          setKanbanTasks((prev) =>
            prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
          );
        } else {
          fetch(list.page);
        }
      })
      .catch(() => setError('Update failed'));
  };

  const priorityVariant = (p) =>
    p === 'HIGH' ? 'destructive' : p === 'MEDIUM' ? 'warning' : 'default';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">Tasks assigned to you</p>
        </div>
        <div className="flex rounded-lg border border-stone-200 bg-stone-50 p-0.5">
          <button
            type="button"
            onClick={() => setView('table')}
            className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
              view === 'table' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Table
          </button>
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
              view === 'kanban' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Kanban
          </button>
        </div>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {view === 'kanban' ? (
        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
            </div>
          ) : kanbanTasks.length === 0 ? (
            <Card className="p-12 text-center text-ink-muted">
              No tasks assigned to you yet.
            </Card>
          ) : (
            <KanbanBoard
              tasks={kanbanTasks}
              onStatusChange={handleStatusChange}
              showAssignee={false}
              showEdit={false}
            />
          )}
        </div>
      ) : (
        <Card className="overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
            </div>
          ) : list.items.length === 0 ? (
            <div className="p-12 text-center text-ink-muted">No tasks assigned to you.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-stone-200 bg-stone-50/80">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Title</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Priority</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Status</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-ink">Update</th>
                  </tr>
                </thead>
                <tbody>
                  {list.items.map((task) => (
                    <tr key={task.id} className="border-b border-stone-100 transition-colors hover:bg-stone-50/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{task.title}</p>
                        {task.description && (
                          <p className="text-sm text-ink-muted">{task.description}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={priorityVariant(task.priority)}>
                          {PRIORITY_LABELS[task.priority] ?? task.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-ink-muted">
                        {STATUS_LABELS[task.status]}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value)}
                          className="h-8 w-auto min-w-[100px] border-stone-200 text-sm"
                        >
                          {TASK_STATUS.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          ))}
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {view === 'table' && list.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 border-t border-stone-200 py-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={list.page <= 1}
                onClick={() => fetch(list.page - 1)}
              >
                Previous
              </Button>
              <span className="px-3 text-sm font-medium text-ink-muted">
                {list.page} / {list.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={list.page >= list.totalPages}
                onClick={() => fetch(list.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}