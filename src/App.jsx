import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import RootOrLayout from './components/RootOrLayout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Employees from './pages/Employees.jsx';
import Tasks from './pages/Tasks.jsx';
import MeTasks from './pages/MeTasks.jsx';
import MyProfile from './pages/MyProfile.jsx';
import HomeRedirect from './components/HomeRedirect.jsx';

function PublicOnly({ children }) {
  const { user, userType, loading } = useAuth();
  if (loading) return null;
  if (user) {
    return <Navigate to={userType === 'employee' ? '/me/tasks' : '/dashboard'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
      <Route path="/" element={<RootOrLayout />}>
        <Route index element={<HomeRedirect />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="employees" element={<Employees />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="me/tasks" element={<MeTasks />} />
        <Route path="me/profile" element={<MyProfile />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
