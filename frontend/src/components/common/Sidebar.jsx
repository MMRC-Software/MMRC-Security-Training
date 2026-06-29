import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import {
    FaHome, FaBuilding, FaUsers, FaCalendarAlt,
    FaClipboardList, FaCheckCircle, FaShieldAlt, FaIdCard,
    FaFileExcel, FaFileArchive, FaSignOutAlt, FaTimes,
    FaChalkboardTeacher, FaSync  // add this import
} from 'react-icons/fa';

const Sidebar = ({ onClose }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
        onClose(); // close sidebar after logout
    };

    const menuItems = [
        { path: '/', label: 'Dashboard', icon: <FaHome />, roles: ['dept_head', 'nominator', 'trainer', 'safety', 'security'] },
        { path: '/departments', label: 'Departments', icon: <FaBuilding />, roles: ['dept_head'] },
        { path: '/nominators', label: 'Nominators', icon: <FaUsers />, roles: ['dept_head'] },
        { path: '/training-schedules', label: 'Schedules', icon: <FaCalendarAlt />, roles: ['trainer'] },
        { path: '/nominate', label: 'Nominate', icon: <FaClipboardList />, roles: ['nominator'] },
        { path: '/my-nominations', label: 'My Nominations', icon: <FaClipboardList />, roles: ['nominator'] },
        { path: '/approve', label: 'Approve', icon: <FaCheckCircle />, roles: ['dept_head'] },
        { path: '/safety', label: 'Safety', icon: <FaShieldAlt />, roles: ['safety'] },
        { path: '/security', label: 'Security', icon: <FaIdCard />, roles: ['security'] },
        { path: '/reports', label: 'Reports', icon: <FaFileExcel />, roles: ['dept_head', 'nominator'] },
        { path: '/internal-trainers', label: 'Internal Trainers', icon: <FaChalkboardTeacher />, roles: ['dept_head'] },
        { path: '/renewals', label: 'Renewals', icon: <FaSync />, roles: ['internal_trainer'] },
    ];

    return (
        <div className="h-full flex flex-col py-4">
            <div className="px-6 py-4 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold">Training System</h2>
                <button onClick={onClose} className="text-gray-600 hover:text-gray-900">
                    <FaTimes size={20} />
                </button>
            </div>
            <nav className="flex-1 px-4 py-4 space-y-2">
                {menuItems.map((item) => {
                    if (user && item.roles.includes(user.role)) {
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={onClose} // close sidebar on navigation
                                className="flex items-center space-x-3 p-2 rounded hover:bg-gray-100 transition-colors"
                            >
                                <span className="text-gray-600">{item.icon}</span>
                                <span className="text-gray-800">{item.label}</span>
                            </Link>
                        );
                    }
                    return null;
                })}
            </nav>
            <div className="px-4 py-4 border-t">
                <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 w-full p-2 rounded hover:bg-gray-100 transition-colors text-red-600"
                >
                    <FaSignOutAlt />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;