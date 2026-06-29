import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';

const SecurityRenewals = () => {
    const [verified, setVerified] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        internalTrainerService.getPendingRenewals()
            .then(data => {
                setVerified(data.filter(r => r.status === 'verified_by_safety'));
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const handleIssue = async (id) => {
        await internalTrainerService.issueRenewedCard(id);
        setVerified(verified.filter(r => r._id !== id));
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
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-800">Issue Renewed Cards</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        {verified.length} pending renewal{verified.length !== 1 ? 's' : ''}
                    </p>
                </div>
                <div className="p-6">
                    {verified.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">No verified renewals awaiting card issuance.</p>
                    ) : (
                        <div className="space-y-4">
                            {verified.map((r) => (
                                <div key={r._id} className="bg-gray-50 p-5 rounded-lg border border-gray-200 hover:shadow-md transition">
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                                        <div>
                                            <p className="text-lg font-semibold text-gray-800">
                                                {r.employee?.firstName} {r.employee?.lastName}
                                            </p>
                                            <div className="mt-1 space-y-1 text-sm text-gray-600">
                                                <p><span className="font-medium">Requested by:</span> {r.requestedBy?.name || 'Unknown'}</p>
                                                <p><span className="font-medium">Validity:</span> {r.validityMonths} months</p>
                                                <p>
                                                    <span className="font-medium">Status:</span>{' '}
                                                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            Verified by Safety
                          </span>
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleIssue(r._id)}
                                            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition"
                                        >
                                            <span className="mr-2">🪪</span> Issue Renewed Card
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