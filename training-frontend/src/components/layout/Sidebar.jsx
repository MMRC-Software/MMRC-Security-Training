import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../../context/AuthContext';
import { Menu, X, LogOut } from 'lucide-react';
import { menuConfig } from '../../config/menuConfig';
import logo from '../../assets/logo.svg';

const Sidebar = ({ isOpen, setIsOpen }) => {
    const { user, logout } = useContext(AuthContext);
    const menus = user ? menuConfig[user.role] || [] : [];

    const sidebarVariants = {
        open: { width: '280px', transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
        closed: { width: '88px', transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }
    };

    const linkContainerVariants = {
        open: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
        closed: { transition: { staggerChildren: 0.05, staggerDirection: -1 } }
    };

    const linkVariants = {
        open: { opacity: 1, x: 0, display: "block" },
        closed: { opacity: 0, x: -10, transitionEnd: { display: "none" } }
    };

    return (
        <motion.div
            variants={sidebarVariants}
            initial="open"
            animate={isOpen ? "open" : "closed"}
            className="h-screen bg-white text-slate-600 flex flex-col flex-shrink-0 relative z-20 border-r border-slate-200 shadow-sm"
        >
            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="absolute -right-3 top-8 bg-white border border-slate-200 text-slate-500 rounded-full p-1.5 shadow-md hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all z-50"
            >
                {isOpen ? <X size={16} /> : <Menu size={16} />}
            </button>

            {/* Header / Logo */}
            <div className="p-7 flex items-center space-x-3 h-24 overflow-hidden border-b border-slate-100">
                <img src={logo} alt="TMS" className="w-24 h-24 object-contain flex-shrink-0" />
                <motion.span variants={linkVariants} className="font-extrabold text-2xl text-slate-900 tracking-tight whitespace-nowrap">
                    TMS.
                </motion.span>
            </div>

            {/* Menu Items */}
            <motion.div
                variants={linkContainerVariants}
                className="flex-1 overflow-y-auto py-6 flex flex-col gap-2 px-4"
            >
                {menus.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center p-3.5 rounded-xl transition-all duration-200 overflow-hidden group ${
                                    isActive
                                        ? 'bg-indigo-50 text-indigo-600 shadow-sm font-semibold'
                                        : 'hover:bg-slate-100 hover:text-slate-900 font-medium'
                                }`
                            }
                        >
                            <Icon size={22} className="flex-shrink-0 min-w-[22px]" />
                            <motion.span variants={linkVariants} className="ml-4 whitespace-nowrap">
                                {item.name}
                            </motion.span>
                        </NavLink>
                    );
                })}
            </motion.div>

            {/* User Profile & Logout */}
            <div className="p-5 border-t border-slate-100">
                <div className="flex items-center overflow-hidden mb-4 p-2 bg-slate-50 border border-slate-100 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0 uppercase font-bold text-lg">
                        {user?.email ? user.email[0].toUpperCase() : '?'}
                    </div>
                    <motion.div variants={linkVariants} className="ml-3 flex flex-col">
                        <span className="text-sm font-bold text-slate-900 truncate w-36">{user?.role || 'User'}</span>
                        <span className="text-xs text-slate-500 truncate w-36">{user?.department || ''} Dept</span>
                    </motion.div>
                </div>

                <button
                    onClick={logout}
                    className="flex items-center p-3.5 w-full text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all overflow-hidden font-medium group"
                >
                    <LogOut size={22} className="flex-shrink-0 group-hover:-translate-x-1 transition-transform" />
                    <motion.span variants={linkVariants} className="ml-4 whitespace-nowrap">
                        Sign Out
                    </motion.span>
                </button>
            </div>
        </motion.div>
    );
};

export default Sidebar;