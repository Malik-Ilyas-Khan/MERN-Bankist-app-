
import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import { useDispatch } from 'react-redux';
import { fetchCurrentUser } from './features/auth/authSlice';

import Home from './pages/Home';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './componentes/common/ProtectedRoute';
import AdminRoute from './componentes/common/AdminRoute';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPages';
import DashboardPage from './pages/DashboardPage';
import TransferPage from './pages/TransferPage';
import TransactionsPage from './pages/Transactionspagee';
import AdminDashboardPage from './pages/AdminDashboardPage';

// Automatically update browser tab title
function PageTitle() {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      '/': 'Bankist',
      '/login': 'Login',
      '/signup': 'Sign Up',
      '/dashboard': 'Dashboard',
      '/transfer': 'Transfer Money',
      '/transactions': 'Transactions',
      '/admin': 'Admin Dashboard',
    };

    const pageTitle = titles[location.pathname] || 'Bankist';

    document.title =
      pageTitle === 'Bankist'
        ? 'Bankist'
        : `${pageTitle} | Bankist`;

  }, [location.pathname]);

  return null;
}

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <PageTitle />

      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/transfer"
            element={
              <ProtectedRoute>
                <TransferPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions"
            element={
              <ProtectedRoute>
                <TransactionsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}
