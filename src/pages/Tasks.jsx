import { useState, useEffect } from 'react';
import { taskService } from '../services/taskService.js';
import { employeeService } from '../services/employeeService.js';
import { PRIORITY_LABELS, STATUS_LABELS, TASK_PRIORITY, TASK_STATUS } from '../utils/constants.js';
import TaskModal from '../components/TaskModal.jsx';

export default function Tasks() {
  const [list, setList] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchTasks = (page = 1) => {
    setLoading(true);
    taskService
      .list({ page, limit: 20 })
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

  useEffect(() => {
    fetchTasks();
    employeeService.list({ limit: 500 }).then(({ data }) => setEmployees(data.items || []));
  }, []);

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
    fetchTasks(list.page);
  };

  const handleStatusChange = (task, newStatus) => {
    taskService
      .update(task.id, { status: newStatus })
      .then(({ data }) => {
        if (data.task) {
          setList((prev) => ({
            ...prev,
            items: prev.items.map((t) => (t.id === data.task.id ? data.task : t)),
          }));
        } else {
          fetchTasks(list.page);
        }
      })
      .catch(() => setError('Update failed'));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
        <button
          type="button"
          onClick={handleCreate}
          className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700"
        >
          Create task
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading...</div>
        ) : list.items.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No tasks yet.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Title</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Assigned to</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Score</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Priority</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">On-chain</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((task) => (
                <tr key={task.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{task.title}</p>
                    {task.description && (
                      <p className="text-sm text-slate-500 truncate max-w-[200px]">
                        {task.description}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {task.assignedTo?.name ?? '-'}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-primary-600">
                      {task.assignedTo?.productivityScore != null ? task.assignedTo.productivityScore : '—'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-sm font-medium ${
                        task.priority === 'HIGH'
                          ? 'text-red-600'
                          : task.priority === 'MEDIUM'
                          ? 'text-amber-600'
                          : 'text-slate-600'
                      }`}
                    >
                      {PRIORITY_LABELS[task.priority] ?? task.priority}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task, e.target.value)}
                      className="text-sm border border-slate-300 rounded px-2 py-1 bg-white"
                    >
                      {TASK_STATUS.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    {task.blockchainTxHash ? (
                      <span
                        className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium"
                        title={task.blockchainTxHash}
                      >
                        ✓ Logged
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleEdit(task)}
                      className="text-primary-600 text-sm hover:underline"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {list.totalPages > 1 && (
          <div className="flex justify-center gap-2 py-3 border-t border-slate-200">
            <button
              type="button"
              disabled={list.page <= 1}
              onClick={() => fetchTasks(list.page - 1)}
              className="px-3 py-1 rounded border border-slate-300 text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm text-slate-600">
              {list.page} / {list.totalPages}
            </span>
            <button
              type="button"
              disabled={list.page >= list.totalPages}
              onClick={() => fetchTasks(list.page + 1)}
              className="px-3 py-1 rounded border border-slate-300 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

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
