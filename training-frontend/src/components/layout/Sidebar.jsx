import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../../context/AuthContext';
import {
    Users, UserPlus, CheckSquare, Briefcase,
    Calendar, CheckCircle, FileText, Shield,
    Menu, X, LogOut, ShieldCheck
} from 'lucide-react';

const menuConfig = {
    "Department Head": [
        { name: "Nominators", path: "/dept/nominators", icon: Users },
        { name: "Internal Trainers", path: "/dept/trainers", icon: UserPlus },
        { name: "Approvals", path: "/dept/approvals", icon: CheckSquare },
        { name: "Employees", path: "/dept/employees", icon: Briefcase },
    ],
    "Nominator": [
        { name: "My Nominations", path: "/nominator/nominations", icon: FileText },
        { name: "Nominate Employees", path: "/nominator/nominate", icon: UserPlus },
        { name: "Correction Window", path: "/nominator/corrections", icon: Shield },
    ],
    "Trainer": [
        { name: "Schedules", path: "/trainer/schedules", icon: Calendar },
        { name: "Mark Attendance", path: "/trainer/attendance", icon: CheckCircle },
    ],
    "Safety": [
        { name: "PIC Marks", path: "/safety/marks", icon: FileText },
    ],
    "Security": [
        { name: "Issue Cards", path: "/security/issue", icon: Shield },
        { name: "Correction Window", path: "/security/corrections", icon: CheckSquare },
    ],
    "Internal Trainer": [
        { name: "Renewals", path: "/internal/renewals", icon: Calendar } // Ensure Calendar is imported from lucide-react
    ]
};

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
            className="h-screen bg-slate-950 text-slate-300 flex flex-col flex-shrink-0 relative z-20"
        >
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="absolute -right-3 top-8 bg-indigo-600 text-white rounded-full p-1.5 shadow-lg shadow-indigo-500/30 hover:bg-indigo-500 transition-colors z-50 border-4 border-slate-50"
            >
                {isOpen ? <X size={16} /> : <Menu size={16} />}
            </button>

            <div className="p-7 flex items-center space-x-3 h-24 overflow-hidden border-b border-white/5">
                <ShieldCheck className="flex-shrink-0 text-indigo-500" size={32} />
                <motion.span variants={linkVariants} className="font-extrabold text-2xl text-white tracking-tight whitespace-nowrap">
                    TMS.
                </motion.span>
            </div>

            <motion.div
                variants={linkContainerVariants}
                className="flex-1 overflow-y-auto py-6 flex flex-col gap-2 px-4"
            >
                {menus.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={index}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center p-3.5 rounded-xl transition-all duration-200 overflow-hidden group ${
                                    isActive
                                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                                        : 'hover:bg-white/5 hover:text-white'
                                }`
                            }
                        >
                            <Icon size={22} className="flex-shrink-0 min-w-[22px]" />
                            <motion.span variants={linkVariants} className="ml-4 font-semibold whitespace-nowrap">
                                {item.name}
                            </motion.span>
                        </NavLink>
                    );
                })}
            </motion.div>

            <div className="p-5 border-t border-white/5">
                <div className="flex items-center overflow-hidden mb-4 p-2 bg-white/5 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 uppercase font-bold text-lg">
                        {user?.email[0]}
                    </div>
                    <motion.div variants={linkVariants} className="ml-3 flex flex-col">
                        <span className="text-sm font-bold text-white truncate w-36">{user?.role}</span>
                        <span className="text-xs text-slate-400 truncate w-36">{user?.department} Dept</span>
                    </motion.div>
                </div>
                <button
                    onClick={logout}
                    className="flex items-center p-3.5 w-full text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-xl transition-all overflow-hidden font-semibold group"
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