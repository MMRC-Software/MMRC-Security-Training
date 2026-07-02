import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';
import { FaSync, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const HeadRenewals = () => {
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPending();
    }, []);

    const fetchPending = async () => {
        setLoading(true);
        try {
            const data = await internalTrainerService.getPendingRenewalsForHead();
            setPending(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id, approved) => {
        try {
            await internalTrainerService.approveRenewal(id, { approved });
            fetchPending();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to approve renewal');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-800">Approve Renewals</h2>
                    <button
                        onClick={fetchPending}
                        className="inline-flex items-center text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-md transition"
                    >
                        <FaSync className="mr-2" /> Refresh
                    </button>
                </div>
                <div className="p-6">
                    {pending.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No pending renewal requests.</p>
                    ) : (
                        <div className="space-y-4">
                            {pending.map((req) => (
                                <div key={req._id} className="bg-gray-50 p-5 rounded-lg border border-gray-200 hover:shadow-md transition">
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                        <div>
                                            <p className="text-lg font-semibold text-gray-800">
                                                {req.employee?.firstName} {req.employee?.lastName}
                                            </p>
                                            <div className="mt-1 space-y-1 text-sm text-gray-600">
                                                <p><span className="font-medium">Requested by:</span> {req.requestedBy?.name || 'Unknown'}</p>
                                                <p><span className="font-medium">Validity:</span> {req.validityMonths} months</p>
                                                <p>
                                                    <span className="font-medium">Status:</span>{' '}
                                                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                        Pending
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-2 flex-shrink-0">
                                            <button
                                                onClick={() => handleApprove(req._id, true)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition flex items-center"
                                            >
                                                <FaCheckCircle className="mr-2" /> Approve
                                            </button>
                                            <button
                                                onClick={() => handleApprove(req._id, false)}
                                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition flex items-center"
                                            >
                                                <FaTimesCircle className="mr-2" /> Reject
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HeadRenewals;