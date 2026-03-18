import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardHome from './pages/dashboard/DashboardHome';
import UsersList from './pages/dashboard/UsersList';
import ProjectsList from './pages/dashboard/ProjectsList';
import AuditLogs from './pages/dashboard/AuditLogs';
import TenantSettings from './pages/dashboard/Settings';
import Billing from './pages/dashboard/Billing';
import ProjectDetails from './pages/dashboard/ProjectDetails';
import Integrations from './pages/dashboard/Integrations';
import Storage from './pages/dashboard/Storage';
import TenantsList from './pages/dashboard/TenantsList';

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
            <Route path="projects" element={<ProjectsList />} />
            <Route path="projects/:id" element={<ProjectDetails />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="billing" element={<Billing />} />
            <Route path="integrations" element={<Integrations />} />
            <Route path="storage" element={<Storage />} />
            <Route path="tenants" element={<TenantsList />} />
            <Route path="settings" element={<TenantSettings />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<div className="h-screen flex flex-col items-center justify-center text-slate-800 bg-slate-50"><h1 className="text-4xl font-bold">404</h1><p>Not Found</p></div>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
