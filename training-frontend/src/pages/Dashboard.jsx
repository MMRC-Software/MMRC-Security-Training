import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { menuConfig } from '../config/menuConfig'; // We'll create this config file

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    if (!user) return null;

    const userMenus = menuConfig[user.role] || [];

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full flex flex-col"
        >
            <div className="mb-10">
                <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
                    Welcome back, {user.role}! 👋
                </h1>
                <p className="text-slate-500 mt-2 text-lg">
                    Here's what's happening in the {user.department} department today.
                </p>
            </div>

            {/* Quick Action Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {userMenus.map((item) => {
                    const Icon = item.icon;
                    return (
                        <motion.div
                            key={item.path}
                            whileHover={{ scale: 1.03, y: -5 }}
                            whileTap={{ scale: 0.98 }}
                            className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-md border border-slate-100/80 hover:shadow-xl hover:border-indigo-200 transition-all duration-300 cursor-pointer group"
                            onClick={() => navigate(item.path)}
                        >
                            <div className="flex flex-col items-center text-center">
                                <div className="w-16 h-16 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl flex items-center justify-center mb-4 group-hover:shadow-inner transition-shadow">
                                    <Icon className="w-8 h-8 text-indigo-600 group-hover:scale-110 transition-transform" />
                                </div>
                                <h3 className="font-semibold text-slate-800 text-lg">{item.name}</h3>
                                <p className="text-sm text-slate-400 mt-1">Click to open</p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {userMenus.length === 0 && (
                <div className="text-center text-slate-500 mt-20">
                    <p>No quick actions available for your role.</p>
                </div>
            )}
        </motion.div>
    );
};

export default Dashboard;