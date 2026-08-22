import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import BookOrder from './pages/customer/BookOrder';

// Agent Pages
import AgentPortal from './pages/agent/AgentPortal';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import OrderManager from './pages/admin/OrderManager';
import ZoneManager from './pages/admin/ZoneManager';
import RateCardManager from './pages/admin/RateCardManager';
import LiveAgentMap from './pages/admin/LiveAgentMap';

// Public & System Design Pages
import PublicTracking from './pages/tracking/PublicTracking';
import SystemDesignDoc from './pages/SystemDesignDoc';

// Protected Route Helpers
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
        <span className="w-6 h-6 border-2 border-brand-400 border-t-transparent rounded-full animate-spin mr-2" />
        <span>Authenticating...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their respective default home
    if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
    if (user.role === 'AGENT') return <Navigate to="/agent" replace />;
    return <Navigate to="/customer" replace />;
  }

  return children;
};

// Root Redirect Helper based on auth state
const RootRedirect = () => {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/track" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user.role === 'AGENT') return <Navigate to="/agent" replace />;
  return <Navigate to="/customer" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-brand-500 selection:text-white">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Root */}
              <Route path="/" element={<RootRedirect />} />

              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/track" element={<PublicTracking />} />
              <Route path="/track/:trackingNumber" element={<PublicTracking />} />
              <Route path="/reschedule/:trackingNumber" element={<PublicTracking />} />
              <Route path="/system-design" element={<SystemDesignDoc />} />

              {/* Customer Routes */}
              <Route
                path="/customer"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/book"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                    <BookOrder />
                  </ProtectedRoute>
                }
              />

              {/* Agent Routes */}
              <Route
                path="/agent"
                element={
                  <ProtectedRoute allowedRoles={['AGENT', 'ADMIN']}>
                    <AgentPortal />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <OrderManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/zones"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <ZoneManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/rate-cards"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <RateCardManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/map"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <LiveAgentMap />
                  </ProtectedRoute>
                }
              />

              {/* 404 Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
