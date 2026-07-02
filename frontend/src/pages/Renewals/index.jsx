import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';
import RenewalRequestForm from './components/RenewalRequestForm';
import RenewalRequestList from './components/RenewalRequestList';

const Renewals = () => {
    const [employees, setEmployees] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchEmployees = async () => {
        try {
            const data = await internalTrainerService.getEmployeesWithCOACards();
            setEmployees(data);
        } catch (err) {
            console.error('Failed to fetch employees with COA cards:', err);
            setEmployees([]);
        }
    };

    const fetchRequests = async () => {
        try {
            const data = await internalTrainerService.getMyRenewalRequests();
            setRequests(data);
        } catch (err) {
            console.error('Failed to fetch renewal requests:', err);
            setRequests([]);
        }
    };

    const fetchAll = async () => {
        setLoading(true);
        await Promise.all([fetchEmployees(), fetchRequests()]);
        setLoading(false);
    };

    useEffect(() => {
        fetchAll();
    }, []);

    const refresh = () => {
        fetchRequests();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Card Renewals</h2>
                        <p className="text-sm text-gray-500">
                            {requests.length} request{requests.length !== 1 ? 's' : ''} total
                        </p>
                    </div>
                    <button
                        onClick={refresh}
                        className="text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded-md transition"
                    >
                        Refresh
                    </button>
                </div>

                <div className="p-6 space-y-8">
                    {/* Request Form – now uses employees with COA cards */}
                    <RenewalRequestForm employees={employees} onSuccess={refresh} />

                    {/* My Requests List */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-3">
                            My Renewal Requests
                            <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                {requests.length}
                            </span>
                        </h3>
                        <RenewalRequestList requests={requests} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Renewals;