import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import TradeHistory from './pages/TradeHistory';
import AddTrade from './pages/AddTrade';
import TradeDetails from './pages/TradeDetails';
import CalendarPage from './pages/CalendarPage';
import ProfileSettings from './pages/ProfileSettings';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Application Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/history" 
            element={
              <ProtectedRoute>
                <TradeHistory />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/add-trade" 
            element={
              <ProtectedRoute>
                <AddTrade />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/edit-trade/:id" 
            element={
              <ProtectedRoute>
                <AddTrade />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/trade/:id" 
            element={
              <ProtectedRoute>
                <TradeDetails />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/calendar" 
            element={
              <ProtectedRoute>
                <CalendarPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <ProfileSettings />
              </ProtectedRoute>
            } 
          />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
