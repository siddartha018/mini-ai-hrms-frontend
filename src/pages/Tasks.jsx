import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { taskService } from '../services/taskService.js';
import { employeeService } from '../services/employeeService.js';
import { useToast } from '../context/ToastContext.jsx';
import { PRIORITY_LABELS, STATUS_LABELS, TASK_STATUS } from '../utils/constants.js';
import TaskModal from '../components/TaskModal.jsx';
import KanbanBoard from '../components/KanbanBoard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Select } from '../components/ui/Select.jsx';

export default function Tasks() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [list, setList] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [kanbanTasks, setKanbanTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [view, setView] = useState('table'); // 'table' | 'kanban'
  const [kanbanMode, setKanbanMode] = useState('status'); // 'status' | 'assignee'

  const fetchTasks = (page = 1, limit = 20) => {
    setLoading(true);
    taskService
      .list({ page, limit })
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

  const fetchKanbanTasks = () => {
    setLoading(true);
    taskService
      .list({ page: 1, limit: 100 })
      .then((res) => {
        const data = res.data?.data ?? res.data;
        const items = data?.items ?? data ?? [];
        setKanbanTasks(Array.isArray(items) ? items : []);
      })
      .catch(() => setError('Failed to load tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    employeeService.list({ limit: 500 }).then(({ data }) => setEmployees(data.items || []));
  }, []);

  useEffect(() => {
    if (view === 'table') fetchTasks(list.page);
    else fetchKanbanTasks();
  }, [view]);

  // Open create modal when navigating with ?openCreate=1
  useEffect(() => {
    if (searchParams.get('openCreate') === '1') {
      setModalOpen(true);
      setEditing(null);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const handleSave = () => {
    setModalOpen(false);
    if (view === 'table') fetchTasks(list.page);
    else fetchKanbanTasks();
  };

  const handleStatusChange = (task, newStatus) => {
    taskService
      .update(task.id, { status: newStatus })
      .then((res) => {
        const data = res.data ?? res;
        const updated = data.task;
        if (updated) {
          showToast('Status updated');
          if (view === 'kanban') {
            setKanbanTasks((prev) =>
              prev.map((t) => (t.id === updated.id ? updated : t))
            );
          } else {
            setList((prev) => ({
              ...prev,
              items: prev.items.map((t) => (t.id === updated.id ? updated : t)),
            }));
          }
        } else {
          if (view === 'table') fetchTasks(list.page);
          else fetchKanbanTasks();
        }
      })
      .catch(() => setError('Update failed'));
  };

  const handleAssign = (task, assignedToId) => {
    if (assignedToId === null || assignedToId === undefined) return;
    taskService
      .update(task.id, { assignedToId })
      .then((res) => {
        const data = res.data ?? res;
        const updated = data.task;
        if (updated) {
          showToast('Task reassigned');
          setKanbanTasks((prev) =>
            prev.map((t) => (t.id === updated.id ? updated : t))
          );
        } else {
          fetchKanbanTasks();
        }
      })
      .catch(() => setError('Failed to reassign task'));
  };

  const priorityVariant = (p) =>
    p === 'HIGH' ? 'destructive' : p === 'MEDIUM' ? 'warning' : 'default';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">Create and manage tasks</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          <Button onClick={handleCreate}>Create task</Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {view === 'kanban' ? (
        <div className="min-h-[400px]">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-stone-600">Board:</span>
            <div className="flex rounded-lg border border-stone-200 bg-stone-50 p-0.5">
              <button
                type="button"
                onClick={() => setKanbanMode('status')}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                  kanbanMode === 'status' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                }`}
              >
                By status
              </button>
              <button
                type="button"
                onClick={() => setKanbanMode('assignee')}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                  kanbanMode === 'assignee' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
                }`}
              >
                By assignee
              </button>
            </div>
            <p className="text-xs text-stone-500">
              {kanbanMode === 'status' ? 'Drag a task to another column to change status.' : 'Drag a task to an employee column to assign it to them.'}
            </p>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
            </div>
          ) : kanbanTasks.length === 0 ? (
            <Card className="p-12 text-center text-ink-muted">
              No tasks yet. Create one to see the board.
            </Card>
          ) : (
            <KanbanBoard
              tasks={kanbanTasks}
              mode={kanbanMode}
              employees={employees}
              onStatusChange={handleStatusChange}
              onAssign={handleAssign}
              onEditTask={handleEdit}
              showAssignee
              showEdit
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
            <div className="p-12 text-center text-ink-muted">No tasks yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-stone-200 bg-stone-50/80">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Title</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Assigned to</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Score</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Priority</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink">On-chain</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-ink">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.items.map((task) => (
                    <tr key={task.id} className="border-b border-stone-100 transition-colors hover:bg-stone-50/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{task.title}</p>
                        {task.description && (
                          <p className="max-w-[200px] truncate text-sm text-ink-muted">
                            {task.description}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {task.assignedTo?.name ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-display font-semibold text-primary-600">
                          {task.assignedTo?.productivityScore != null ? task.assignedTo.productivityScore : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={priorityVariant(task.priority)}>
                          {PRIORITY_LABELS[task.priority] ?? task.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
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
                      <td className="px-4 py-3">
                        {task.blockchainTxHash ? (
                          <Badge variant="success" title={task.blockchainTxHash}>
                            ✓ Logged
                          </Badge>
                        ) : (
                          <span className="text-xs text-ink-muted">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(task)}>
                          Edit
                        </Button>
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
                onClick={() => fetchTasks(list.page - 1)}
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
                onClick={() => fetchTasks(list.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </Card>
      )}

      {modalOpen && (
        <TaskModal
          task={editing}
          employees={employees}
          onClose={() => setModalOpen(false)}
          onSaved={handleSave}
        />
      )}
    </div>
  );
}
