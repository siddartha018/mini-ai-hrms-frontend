import { useState, useEffect } from 'react';
import { taskService } from '../services/taskService.js';
import { TASK_PRIORITY } from '../utils/constants.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from './ui/Button.jsx';
import { Input, Textarea } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';
import { Select } from './ui/Select.jsx';

export default function TaskModal({ task, employees, onClose, onSaved }) {
  const { showToast } = useToast();
  const [assignedToId, setAssignedToId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEdit = !!task;

  useEffect(() => {
    if (task) {
      setAssignedToId(task.assignedToId ?? '');
      setTitle(task.title);
      setDescription(task.description ?? '');
      setPriority(task.priority ?? 'MEDIUM');
    } else if (employees.length > 0) {
      setAssignedToId(employees[0].id);
    }
  }, [task, employees]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const payload = { assignedToId, title, description, priority };
    const promise = isEdit
      ? taskService.update(task.id, payload)
      : taskService.create(payload);
    promise
      .then(() => {
        showToast(isEdit ? 'Task updated' : 'Task created');
        onSaved();
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to save'))
      .finally(() => setLoading(false));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md shadow-soft-hover">
        <div className="card-header">
          <h2 className="card-title">{isEdit ? 'Edit task' : 'Create task'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label>Assigned to</Label>
            <Select
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              required
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.department})
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label>Priority</Label>
            <Select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {TASK_PRIORITY.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
