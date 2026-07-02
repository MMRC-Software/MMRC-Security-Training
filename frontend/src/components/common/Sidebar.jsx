import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import {
    FaHome, FaBuilding, FaUsers, FaCalendarAlt,
    FaClipboardList, FaCheckCircle, FaShieldAlt, FaIdCard,
    FaFileExcel, FaSignOutAlt, FaTimes,
    FaChalkboardTeacher, FaSync, FaUserCheck, FaGraduationCap
} from 'react-icons/fa';

const Sidebar = ({ onClose }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
        onClose();
    };

    const renderSection = (title, items) => {
        const filtered = items.filter(item => user && item.roles.includes(user.role));
        if (filtered.length === 0) return null;

        return (
            <div className="mt-6 first:mt-0">
                <div className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    {title}
                </div>
                <div className="mt-2 space-y-1">
                    {filtered.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors text-gray-700 hover:text-gray-900"
                        >
                            <span className="text-gray-500 text-lg">{item.icon}</span>
                            <span className="text-sm font-medium">{item.label}</span>
                        </Link>
                    ))}
                </div>
            </div>
        );
    };

    const sections = [
        {
            title: 'General',
            items: [
                { path: '/', label: 'Dashboard', icon: <FaHome />, roles: ['dept_head', 'nominator', 'trainer', 'safety', 'security', 'internal_trainer'] },
            ]
        },
        {
            title: 'Management',
            items: [
                { path: '/departments', label: 'Departments', icon: <FaBuilding />, roles: ['dept_head'] },
                { path: '/nominators', label: 'Nominators', icon: <FaUsers />, roles: ['dept_head'] },
                { path: '/internal-trainers', label: 'Internal Trainers', icon: <FaChalkboardTeacher />, roles: ['dept_head'] },
            ]
        },
        {
            title: 'Training',
            items: [
                { path: '/training-schedules', label: 'Schedules', icon: <FaCalendarAlt />, roles: ['trainer'] },
                { path: '/nominate', label: 'Nominate', icon: <FaClipboardList />, roles: ['nominator'] },
                { path: '/my-nominations', label: 'My Nominations', icon: <FaClipboardList />, roles: ['nominator'] },
            ]
        },
        {
            title: 'Approvals & Security',
            items: [
                { path: '/approve', label: 'Approve', icon: <FaCheckCircle />, roles: ['dept_head'] },
                // Safety pages – now three separate entries
                { path: '/safety', label: 'Safety Overview', icon: <FaShieldAlt />, roles: ['safety'] },
                { path: '/safety/attendance', label: 'Mark Attendance', icon: <FaUserCheck />, roles: ['safety'] },
                { path: '/safety/pic-marks', label: 'PIC Marks', icon: <FaGraduationCap />, roles: ['safety'] },
                // Security pages
                { path: '/security', label: 'Security', icon: <FaIdCard />, roles: ['security'] },
                // In the "Approvals & Security" section, add:
                { path: '/renewals/head', label: 'Approve Renewals', icon: <FaCheckCircle />, roles: ['dept_head'] },
                { path: '/renewals/security', label: 'Issue Renewals', icon: <FaSync />, roles: ['security'] },
            ]
        },
        {
            title: 'Reports & Renewals',
            items: [
                { path: '/reports', label: 'Reports', icon: <FaFileExcel />, roles: ['dept_head', 'nominator'] },
                { path: '/renewals', label: 'My Renewal Requests', icon: <FaSync />, roles: ['internal_trainer'] },
            ]
        }
    ];

    return (
        <div className="h-full flex flex-col bg-white shadow-lg">
            {/* Header */}
            <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
                <h2 className="text-xl font-bold text-gray-800">Training System</h2>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                    <FaTimes size={20} />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-4 overflow-y-auto">
                {sections.map((section, idx) => (
                    <div key={idx}>
                        {renderSection(section.title, section.items)}
                    </div>
                ))}
            </nav>

            {/* Footer / Logout */}
            <div className="px-4 py-4 border-t bg-gray-50">
                <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 w-full px-3 py-2 rounded-md hover:bg-gray-200 transition-colors text-red-600"
                >
                    <FaSignOutAlt className="text-lg" />
                    <span className="text-sm font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;