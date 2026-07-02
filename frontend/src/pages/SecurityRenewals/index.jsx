import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';
import { FaSync, FaIdCard } from 'react-icons/fa';

const SecurityRenewals = () => {
    const [approved, setApproved] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchApproved();
    }, []);

    const fetchApproved = async () => {
        setLoading(true);
        try {
            const data = await internalTrainerService.getApprovedRenewals();
            setApproved(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleIssue = async (id) => {
        try {
            await internalTrainerService.issueRenewedCard(id);
            fetchApproved();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to issue card');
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
                    <h2 className="text-2xl font-bold text-gray-800">Issue Renewed Cards</h2>
                    <button
                        onClick={fetchApproved}
                        className="inline-flex items-center text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-md transition"
                    >
                        <FaSync className="mr-2" /> Refresh
                    </button>
                </div>
                <div className="p-6">
                    {approved.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No approved renewals awaiting issuance.</p>
                    ) : (
                        <div className="space-y-4">
                            {approved.map((req) => (
                                <div key={req._id} className="bg-gray-50 p-5 rounded-lg border border-gray-200 hover:shadow-md transition">
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                        <div>
                                            <p className="text-lg font-semibold text-gray-800">
                                                {req.employee?.firstName} {req.employee?.lastName}
                                            </p>
                                            <div className="mt-1 space-y-1 text-sm text-gray-600">
                                                <p><span className="font-medium">Approved by:</span> {req.approvedByHead?.name || 'Head'}</p>
                                                <p><span className="font-medium">Validity:</span> {req.validityMonths} months</p>
                                                <p>
                                                    <span className="font-medium">Status:</span>{' '}
                                                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                                        Approved by Head
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleIssue(req._id)}
                                            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition"
                                        >
                                            <FaIdCard className="mr-2" /> Issue Renewed Card
                                        </button>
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

export default SecurityRenewals;