import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, token } = useAuth();
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (user.role !== 'owner') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-slate-400">
        <span className="text-5xl">🚫</span>
        <h2 className="font-display text-xl text-slate-200">Access Denied</h2>
        <p className="text-sm">Owner account required.</p>
      </div>
    );
  }

  return children;
}
