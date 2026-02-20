import { useState, useEffect } from 'react';
import { useMetaMask } from '../hooks/useMetaMask.js';
import { meService } from '../services/meService.js';

export default function MyProfile() {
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
      .then(({ data }) => setProfile(data.employee))
      .catch(() => setError('Failed to save wallet'));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse text-slate-500">Loading profile...</div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-lg bg-red-50 text-red-700 p-4">{error || 'No profile'}</div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 mb-6">My Profile</h1>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
      )}
      {walletError && (
        <div className="mb-4 p-3 rounded-lg bg-amber-50 text-amber-800 text-sm">{walletError}</div>
      )}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-lg">
        <dl className="space-y-3">
          <div>
            <dt className="text-sm font-medium text-slate-500">Name</dt>
            <dd className="text-slate-900">{profile.name}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Email</dt>
            <dd className="text-slate-900">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Role</dt>
            <dd className="text-slate-900">{profile.role}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Department</dt>
            <dd className="text-slate-900">{profile.department}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500">Productivity score</dt>
            <dd className="text-slate-900">{profile.productivityScore ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-500 mb-1">Wallet address</dt>
            <dd className="text-slate-900">
              {profile.walletAddress ? (
                <span className="text-sm font-mono" title={profile.walletAddress}>
                  {profile.walletAddress.slice(0, 10)}...{profile.walletAddress.slice(-8)}
                </span>
              ) : (
                <span className="text-slate-400">Not linked</span>
              )}
            </dd>
            <button
              type="button"
              onClick={linkWallet}
              className="mt-2 text-sm text-primary-600 hover:underline"
            >
              {account ? 'Link this wallet' : 'Connect MetaMask & link'}
            </button>
            {account && (
              <button
                type="button"
                onClick={disconnect}
                className="ml-3 text-sm text-slate-500 hover:underline"
              >
                Disconnect
              </button>
            )}
          </div>
        </dl>
      </div>
    </div>
  );
}
