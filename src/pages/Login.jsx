import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { authService } from '../services/authService.js';

export default function Login() {
  const [isEmployee, setIsEmployee] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationEmail, setOrganizationEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('login');
  const [setupToken, setSetupToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { login, loginAsEmployee } = useAuth();
  const navigate = useNavigate();

  const handleEmployeeLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authService.employeeLogin({
        organizationEmail,
        email,
        password: password.trim() || undefined,
      });
      if (data.requiresPasswordSetup) {
        setSetupToken(data.setupToken);
        setStep('setPassword');
      } else {
        loginAsEmployee(data.employee, data.organization, data.token);
        navigate('/me/tasks');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await authService.setEmployeePassword(setupToken, newPassword);
      loginAsEmployee(data.employee, data.organization, data.token);
      navigate('/me/tasks');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set password');
    } finally {
      setLoading(false);
    }
  };

  const handleOrgLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authService.login({ email, password });
      login(data.organization, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    if (isEmployee && step === 'setPassword') {
      handleSetPassword(e);
      return;
    }
    if (isEmployee) {
      handleEmployeeLogin(e);
      return;
    }
    handleOrgLogin(e);
  };

  if (isEmployee && step === 'setPassword') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-primary-50 px-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Set your password</h1>
            <p className="text-slate-500 text-sm mb-6">
              You’re logging in for the first time. Choose a password (min 8 characters). You’ll use it next time you sign in.
            </p>
            <form onSubmit={handleSetPassword} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
              )}
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Min 8 characters"
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1">
                  Confirm password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {loading ? 'Setting password...' : 'Set password & sign in'}
              </button>
              <button
                type="button"
                onClick={() => { setStep('login'); setError(''); setNewPassword(''); setConfirmPassword(''); }}
                className="w-full py-2 text-slate-500 hover:text-slate-700 text-sm"
              >
                Back to login
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-primary-50 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Sign in</h1>
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              onClick={() => { setIsEmployee(false); setStep('login'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                !isEmployee ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Organization
            </button>
            <button
              type="button"
              onClick={() => { setIsEmployee(true); setStep('login'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                isEmployee ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              Employee
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
            )}
            {isEmployee && (
              <div>
                <label htmlFor="organizationEmail" className="block text-sm font-medium text-slate-700 mb-1">
                  Organization email
                </label>
                <input
                  id="organizationEmail"
                  type="email"
                  value={organizationEmail}
                  onChange={(e) => setOrganizationEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="admin@company.com"
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                {isEmployee ? 'Your email' : 'Email'}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder={isEmployee ? 'you@company.com' : 'org@company.com'}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
                {isEmployee ? 'Password (leave blank first time)' : 'Password'}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!isEmployee}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder={isEmployee ? 'First time? Leave blank' : ''}
              />
              {isEmployee && (
                <p className="mt-1 text-xs text-slate-500">
                  First time? Enter only organization email and your email, then we’ll ask you to set a password. Next time, enter your password here.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          {!isEmployee && (
            <p className="mt-6 text-center text-sm text-slate-500">
              No account?{' '}
              <Link to="/register" className="text-primary-600 hover:underline">
                Register organization
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
