import { useState, useEffect } from 'react';
import { employeeService } from '../services/employeeService.js';
import { useMetaMask } from '../hooks/useMetaMask.js';
import { useToast } from '../context/ToastContext.jsx';
import EmployeeModal from '../components/EmployeeModal.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';

export default function Employees() {
  const { showToast } = useToast();
  const [list, setList] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { account, connect, disconnect, error: walletError } = useMetaMask();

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
      .then(() => {
        showToast('Employee removed');
        fetch(list.page);
      })
      .catch(() => setError('Delete failed'));
  };

  const linkWallet = (emp) => {
    if (!account) {
      connect();
      return;
    }
    employeeService
      .updateWallet(emp.id, account)
      .then(() => {
        showToast('Wallet linked');
        fetch(list.page);
      })
      .catch(() => setError('Failed to save wallet'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">Manage your team</p>
        </div>
        <div className="flex items-center gap-3">
          {walletError && (
            <span className="text-sm font-semibold text-red-600">{walletError}</span>
          )}
          {account ? (
            <>
              <span className="max-w-[140px] truncate text-sm text-ink-muted" title={account}>
                {account.slice(0, 6)}...{account.slice(-4)}
              </span>
              <Button variant="ghost" size="sm" onClick={disconnect}>
                Disconnect
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" onClick={connect}>
              Connect MetaMask
            </Button>
          )}
          <Button onClick={handleCreate}>Add employee</Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
          </div>
        ) : list.items.length === 0 ? (
          <div className="p-12 text-center text-ink-muted">No employees yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-stone-200 bg-stone-50/80">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Role</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Department</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Wallet</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-ink">Score</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-ink">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.items.map((emp) => (
                  <tr key={emp.id} className="border-b border-stone-100 transition-colors hover:bg-stone-50/50">
                    <td className="px-4 py-3 font-semibold text-ink">{emp.name}</td>
                    <td className="px-4 py-3 text-ink-muted">{emp.email}</td>
                    <td className="px-4 py-3 text-ink-muted">{emp.role}</td>
                    <td className="px-4 py-3 text-ink-muted">{emp.department}</td>
                    <td className="px-4 py-3">
                      {emp.walletAddress ? (
                        <span className="block max-w-[120px] truncate text-xs text-ink-muted" title={emp.walletAddress}>
                          {emp.walletAddress.slice(0, 6)}...{emp.walletAddress.slice(-4)}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => linkWallet(emp)}
                          className="text-xs font-semibold text-primary-600 hover:underline"
                        >
                          {account ? 'Link this wallet' : 'Connect & link'}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-display font-semibold text-primary-600">
                        {emp.productivityScore != null ? emp.productivityScore : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(emp)}>
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleDelete(emp.id)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {list.totalPages > 1 && (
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
