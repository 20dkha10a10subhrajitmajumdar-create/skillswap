import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/slices/authSlice';

// Layout
import AppLayout from './components/layout/AppLayout';
import Toast from './components/ui/Toast';

// Public pages
import Landing from './pages/Landing';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// App pages
import Dashboard from './pages/user/Dashboard';
import Profile from './pages/user/Profile';
import Discover from './pages/user/Discover';
import Messages from './pages/user/Messages';
import Notifications from './pages/user/Notifications';
import SwapRequests from './pages/user/SwapRequests';
import Sessions from './pages/user/Sessions';
import Settings from './pages/user/Settings';
import Leaderboard from './pages/user/Leaderboard';
import Community from './pages/community/Community';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isInitializing } = useSelector(s => s.auth);
  if (isInitializing) return null; // wait silently — no flash
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isInitializing } = useSelector(s => s.auth);
  if (isInitializing) return null;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function BootstrapAuth({ children }) {
  const dispatch = useDispatch();
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    // Migrate any token left in localStorage from before this fix
    const legacyToken = localStorage.getItem('accessToken');
    if (legacyToken) {
      sessionStorage.setItem('accessToken', legacyToken);
      localStorage.removeItem('accessToken');
    }
    const token = sessionStorage.getItem('accessToken');
    if (token) dispatch(fetchMe());
  }, [dispatch]);

  return children; // always render — no spinner blocking the UI
}

export default function App() {
  return (
    <BrowserRouter>
      <Toast />
      <BootstrapAuth>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected app routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile/:id" element={<Profile />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/requests" element={<SwapRequests />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/community" element={<Community />} />
            <Route path="/reviews" element={<Profile />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BootstrapAuth>
    </BrowserRouter>
  );
}
