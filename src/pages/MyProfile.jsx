import { useState, useEffect } from 'react';
import { useMetaMask } from '../hooks/useMetaMask.js';
import { meService } from '../services/meService.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card.jsx';

export default function MyProfile() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { account, connect, disconnect, error: walletError } = useMetaMask();

  useEffect(() => {
    meService
      .getProfile()
      .then(({ data }) => setProfile(data.employee))
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const linkWallet = () => {
    if (!account) {
      connect();
      return;
    }
    meService
      .updateWallet(account)
      .then(({ data }) => {
        showToast('Wallet linked');
        setProfile(data.employee);
      })
      .catch(() => setError('Failed to save wallet'));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
        {error || 'No profile'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Your account details</p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}
      {walletError && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-800">
          {walletError}
        </div>
      )}
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <dt className="text-sm font-semibold text-ink-muted">Name</dt>
            <dd className="mt-0.5 font-medium text-ink">{profile.name}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink-muted">Email</dt>
            <dd className="mt-0.5 font-medium text-ink">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink-muted">Role</dt>
            <dd className="mt-0.5 font-medium text-ink">{profile.role}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink-muted">Department</dt>
            <dd className="mt-0.5 font-medium text-ink">{profile.department}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink-muted">Productivity score</dt>
            <dd className="mt-0.5 font-medium text-ink">{profile.productivityScore ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink-muted">Wallet address</dt>
            <dd className="mt-0.5 font-medium text-ink">
              {profile.walletAddress ? (
                <span className="font-mono text-sm" title={profile.walletAddress}>
                  {profile.walletAddress.slice(0, 10)}...{profile.walletAddress.slice(-8)}
                </span>
              ) : (
                <span className="text-ink-muted">Not linked</span>
              )}
            </dd>
            <div className="mt-2 flex gap-2">
              <Button variant="secondary" size="sm" onClick={linkWallet}>
                {account ? 'Link this wallet' : 'Connect MetaMask & link'}
              </Button>
              {account && (
                <Button variant="ghost" size="sm" onClick={disconnect}>
                  Disconnect
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
