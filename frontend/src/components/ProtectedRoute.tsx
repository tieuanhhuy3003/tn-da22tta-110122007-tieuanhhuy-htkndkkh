import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  adminOnly?: boolean;
  staffAllowed?: boolean;
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ adminOnly, staffAllowed, children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="text-center p-5">⏳ Đang tải...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly) {
    const isAuthorized = user.role === 'admin' || (staffAllowed && user.role === 'staff');
    if (!isAuthorized) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
