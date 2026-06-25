import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-4">Dashboard</h2>
            <p>Welcome, {user?.name || 'User'}!</p>
            <p className="text-gray-600">Your role: {user?.role}</p>
        </div>
    );
};

export default Dashboard;