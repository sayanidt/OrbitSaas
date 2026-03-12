import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardHome from './pages/dashboard/DashboardHome';
import UsersList from './pages/dashboard/UsersList';

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="users" element={<UsersList />} />
            <Route path="tenants" element={<div className="font-bold text-2xl text-slate-800">Tenants Management</div>} />
            <Route path="settings" element={<div className="font-bold text-2xl text-slate-800">System Settings</div>} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<div className="h-screen flex flex-col items-center justify-center text-slate-800 bg-slate-50"><h1 className="text-4xl font-bold">404</h1><p>Not Found</p></div>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
