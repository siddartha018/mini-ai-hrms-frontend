import { useAuth } from '../context/AuthContext.jsx';
import { useLocation, Outlet, Navigate } from 'react-router-dom';
import Layout from './Layout.jsx';
import Landing from '../pages/Landing.jsx';

export default function RootOrLayout() {
  const { user, loading, userType } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    if (location.pathname !== '/') return <Navigate to="/login" replace />;
    return <Landing />;
  }

  return <Layout />;
}
