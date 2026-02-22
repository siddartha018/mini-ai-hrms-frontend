import { useState, useEffect } from 'react';
import { employeeService } from '../services/employeeService.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from './ui/Button.jsx';
import { Input } from './ui/Input.jsx';
import { Label } from './ui/Label.jsx';

export default function EmployeeModal({ employee, onClose, onSaved }) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [skills, setSkills] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEdit = !!employee;

  useEffect(() => {
    if (employee) {
      setName(employee.name);
      setEmail(employee.email);
      setRole(employee.role);
      setDepartment(employee.department);
      setSkills(Array.isArray(employee.skills) ? employee.skills.join(', ') : '');
    }
  }, [employee]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const skillsArr = skills
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const payload = { name, email, role, department, skills: skillsArr };
    if (password.trim()) payload.password = password.trim();
    const promise = isEdit
      ? employeeService.update(employee.id, payload)
      : employeeService.create(payload);
    promise
      .then(() => {
        showToast(isEdit ? 'Employee updated' : 'Employee added');
        onSaved();
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to save'))
      .finally(() => setLoading(false));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-md shadow-soft-hover">
        <div className="card-header">
          <h2 className="card-title">{isEdit ? 'Edit employee' : 'Add employee'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isEdit}
              className="disabled:bg-stone-100"
            />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Department</Label>
            <Input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Skills (comma-separated)</Label>
            <Input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, Node, SQL"
            />
          </div>
          <div className="space-y-2">
            <Label>
              {isEdit
                ? 'New password (leave blank to keep current)'
                : 'Initial password (optional, min 8 — lets employee sign in)'}
            </Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              placeholder={isEdit ? '••••••••' : 'Optional'}
            />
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
