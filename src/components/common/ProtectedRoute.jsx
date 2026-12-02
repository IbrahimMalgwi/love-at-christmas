import React from 'react';
import { Navigate } from 'react-router-dom';
import { Skeleton } from '../ui';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const { user, admin, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-canvas flex items-center justify-center">
                <Skeleton label="Checking authentication" className="mx-4 max-w-sm" />
            </div>
        );
    }

    // If not authenticated at all, redirect to login
    if (!user) {
        return <Navigate to="/admin/login" replace />;
    }

    // If route requires admin but user is not admin
    if (requireAdmin && !admin) {
        return (
            <div className="min-h-screen bg-canvas flex items-center justify-center">
                <div className="text-center max-w-md p-6 panel">
                    <div className="text-red-600 text-4xl mb-4">⚠️</div>
                    <h2 className="text-xl font-bold text-ink mb-2">Access Denied</h2>
                    <p className="text-muted mb-4">
                        You don't have administrator privileges to access this page.
                    </p>
                    <a
                        href="/admin/dashboard"
                        className="inline-block bg-[#9f2345] text-white px-4 py-2 rounded-lg hover:bg-red-700"
                    >
                        Go to Dashboard
                    </a>
                </div>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;