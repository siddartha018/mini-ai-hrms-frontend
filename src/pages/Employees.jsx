import { useState, useEffect } from 'react';
import { employeeService } from '../services/employeeService.js';
import { useMetaMask } from '../hooks/useMetaMask.js';
import EmployeeModal from '../components/EmployeeModal.jsx';

export default function Employees() {
  const [list, setList] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { account, connect, disconnect, error: walletError, isMumbai } = useMetaMask();

  const fetch = (page = 1) => {
    setLoading(true);
    employeeService
      .list({ page, limit: 20 })
      .then(({ data }) =>
        setList({
          items: data.items,
          total: data.total,
          page: data.page,
          totalPages: data.totalPages,
        })
      )
      .catch(() => setError('Failed to load employees'))
      .finally(() => setLoading(false));
  };

  useEffect(() => fetch(), []);

  const handleCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleEdit = (emp) => {
    setEditing(emp);
    setModalOpen(true);
  };

  const handleSave = () => {
    setModalOpen(false);
    fetch(list.page);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this employee?')) return;
    employeeService
      .delete(id)
      .then(() => fetch(list.page))
      .catch(() => setError('Delete failed'));
  };

  const linkWallet = (emp) => {
    if (!account) {
      connect();
      return;
    }
    employeeService
      .updateWallet(emp.id, account)
      .then(() => fetch(list.page))
      .catch(() => setError('Failed to save wallet'));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Employees</h1>
        <div className="flex items-center gap-3">
          {walletError && (
            <span className="text-sm text-red-600">{walletError}</span>
          )}
          {account ? (
            <>
              <span className="text-sm text-slate-600 truncate max-w-[140px]" title={account}>
                {account.slice(0, 6)}...{account.slice(-4)}
              </span>
              <button
                type="button"
                onClick={disconnect}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                Disconnect
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={connect}
              className="px-3 py-1.5 text-sm bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
            >
              Connect MetaMask
            </button>
          )}
          <button
            type="button"
            onClick={handleCreate}
            className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700"
          >
            Add employee
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">Loading...</div>
        ) : list.items.length === 0 ? (
          <div className="p-12 text-center text-slate-500">No employees yet.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Name</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Email</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Role</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Department</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Wallet</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-slate-700">Score</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((emp) => (
                <tr key={emp.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-medium text-slate-900">{emp.name}</td>
                  <td className="py-3 px-4 text-slate-600">{emp.email}</td>
                  <td className="py-3 px-4 text-slate-600">{emp.role}</td>
                  <td className="py-3 px-4 text-slate-600">{emp.department}</td>
                  <td className="py-3 px-4">
                    {emp.walletAddress ? (
                      <span className="text-xs text-slate-500 truncate max-w-[120px] block" title={emp.walletAddress}>
                        {emp.walletAddress.slice(0, 6)}...{emp.walletAddress.slice(-4)}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => linkWallet(emp)}
                        className="text-xs text-primary-600 hover:underline"
                      >
                        {account ? 'Link this wallet' : 'Connect & link'}
                      </button>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-primary-600">
                      {emp.productivityScore != null ? emp.productivityScore : '-'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleEdit(emp)}
                      className="text-primary-600 text-sm hover:underline mr-2"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(emp.id)}
                      className="text-red-600 text-sm hover:underline"
                    >
                      Delete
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

      {modalOpen && (
        <EmployeeModal
          employee={editing}
          onClose={() => setModalOpen(false)}
          onSaved={handleSave}
        />
      )}
    </div>
  );
}
