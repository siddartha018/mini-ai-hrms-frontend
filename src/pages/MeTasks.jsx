import { useState, useEffect } from 'react';
import { meService } from '../services/meService.js';
import { STATUS_LABELS, PRIORITY_LABELS, TASK_STATUS } from '../utils/constants.js';

export default function MeTasks() {
  const [list, setList] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetch = (page = 1) => {
    setLoading(true);
    meService
      .getTasks({ page, limit: 20 })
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

  useEffect(() => fetch(), []);

  const handleStatusChange = (task, newStatus) => {
    meService
      .updateTaskStatus(task.id, newStatus)
      .then(() => fetch(list.page))
      .catch(() => setError('Update failed'));
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">My Tasks</h1>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading...</div>
        ) : list.items.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No tasks assigned to you.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Title</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Priority</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Status</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-slate-700">Update</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((task) => (
                <tr key={task.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{task.title}</p>
                    {task.description && (
                      <p className="text-sm text-slate-500">{task.description}</p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {PRIORITY_LABELS[task.priority] ?? task.priority}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-sm font-medium text-slate-700">
                      {STATUS_LABELS[task.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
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
              onClick={() => fetch(list.page - 1)}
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
              onClick={() => fetch(list.page + 1)}
              className="px-3 py-1 rounded border border-slate-300 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
