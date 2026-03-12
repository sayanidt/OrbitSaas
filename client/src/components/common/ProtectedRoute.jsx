import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50"><div className="animate-spin w-8 h-8 rounded-full border-b-2 border-brand-600"></div></div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // User is not permitted
        return <div className="p-8 text-center text-red-600">Access Denied: You don't have permission to view this page.</div>;
    }

    return children;
};

export default ProtectedRoute;
