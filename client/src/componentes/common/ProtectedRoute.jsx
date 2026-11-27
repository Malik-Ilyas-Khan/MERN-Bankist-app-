import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authChecked } = useSelector((state) => state.auth);

  if (!authChecked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm font-medium text-[#888]">
        Verifying secure session...
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}