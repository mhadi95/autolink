import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

const ProtectedRoute = ({ role }) => {
  const { isAuthenticated, role: userRole, loading } = useAuth();

  if (loading) return <Spinner />;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (role && userRole !== role) {
    // Wrong role — redirect to appropriate home
    return <Navigate to={userRole === 'dealer' ? '/dealer/dashboard' : '/'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
