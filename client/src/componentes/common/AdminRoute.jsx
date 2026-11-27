import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

export default function AdminRoute({ children }) {
  const { isAuthenticated, authChecked, user } = useSelector((state) => state.auth);

  if (!authChecked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#888]">
        Verifying administrator access...
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;

  return children;
}