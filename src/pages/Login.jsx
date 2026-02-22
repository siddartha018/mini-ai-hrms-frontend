import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { authService } from '../services/authService.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Label } from '../components/ui/Label.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card.jsx';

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
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-8">
        <Link to="/" className="mb-4 text-sm font-medium text-ink-muted hover:text-ink">← Back to home</Link>
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Set your password</CardTitle>
            <CardDescription>
              First time signing in. Choose a password (min 8 characters) to use next time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSetPassword} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="newPassword">Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Min 8 characters"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Setting password...' : 'Set password & sign in'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => {
                  setStep('login');
                  setError('');
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                Back to login
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-8">
      <Link to="/" className="mb-4 text-sm font-medium text-ink-muted hover:text-ink">← Back to home</Link>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setIsEmployee(false);
                setStep('login');
                setError('');
              }}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                !isEmployee ? 'bg-primary-600 text-white' : 'bg-stone-100 text-ink-muted hover:bg-stone-200'
              }`}
            >
              Organization
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEmployee(true);
                setStep('login');
                setError('');
              }}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                isEmployee ? 'bg-primary-600 text-white' : 'bg-stone-100 text-ink-muted hover:bg-stone-200'
              }`}
            >
              Employee
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}
            {isEmployee && (
              <div className="space-y-2">
                <Label htmlFor="organizationEmail">Organization email</Label>
                <Input
                  id="organizationEmail"
                  type="email"
                  value={organizationEmail}
                  onChange={(e) => setOrganizationEmail(e.target.value)}
                  required
                  placeholder="admin@company.com"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">{isEmployee ? 'Your email' : 'Email'}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={isEmployee ? 'you@company.com' : 'org@company.com'}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">
                {isEmployee ? 'Password (leave blank first time)' : 'Password'}
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!isEmployee}
                placeholder={isEmployee ? 'First time? Leave blank' : ''}
              />
              {isEmployee && (
                <p className="text-xs text-ink-muted">
                  First time? Enter org email and your email only; we’ll ask you to set a password.
                </p>
              )}
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>
          {!isEmployee && (
            <p className="mt-6 text-center text-sm text-ink-muted">
              No account?{' '}
              <Link to="/register" className="text-primary-600 hover:underline">
                Register organization
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
