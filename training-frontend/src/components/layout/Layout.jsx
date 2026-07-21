import React, { useState, useContext } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './Sidebar';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';

const Layout = () => {
    const { user, loading } = useContext(AuthContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            {/* Beautiful Toast Notifications Configuration */}
            <Toaster
                position="top-right"
                toastOptions={{
                    className: 'font-semibold shadow-xl rounded-xl',
                    style: { background: '#334155', color: '#fff' },
                    success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
                    error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
                }}
            />

            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <motion.div
                layout
                className="flex-1 overflow-y-auto"
            >
                <div className="p-10 h-full max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </motion.div>
        </div>
    );
};

export default Layout;