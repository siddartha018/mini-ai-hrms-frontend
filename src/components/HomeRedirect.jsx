import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function HomeRedirect() {
  const { userType } = useAuth();
  return <Navigate to={userType === 'employee' ? '/me/tasks' : '/dashboard'} replace />;
}
