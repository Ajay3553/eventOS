import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context';
import { authService } from '../../services';

const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  // Check if user is authenticated using authService
  const isAuthenticated = authService.isAuthenticated() && !!user;

  // Show loading indicator while checking authentication status
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const adminOnly = ['/admindashboard', '/system-settings'].includes(
    location.pathname.toLowerCase().replace(/\/+$/, '')
  );
  if (adminOnly && user.role !== 'admin') return <Navigate to="/home" replace />;

  return <Outlet />;
};

export default ProtectedRoute;