import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full flex flex-col"
        >
            <div className="mb-8">
                <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
                    Welcome back, {user?.role}! 👋
                </h1>
                <p className="text-slate-500 mt-2 text-lg">
                    Here's what's happening in the {user?.department} department today.
                </p>
            </div>

            {/* Aesthetic Grid Placeholder */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((item) => (
                    <div key={item} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center h-48">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-4">
                            <span className="font-bold text-xl">{item}</span>
                        </div>
                        <h3 className="font-semibold text-slate-700">Quick Stats Widget</h3>
                        <p className="text-sm text-slate-400 mt-1">Coming soon...</p>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default Dashboard;