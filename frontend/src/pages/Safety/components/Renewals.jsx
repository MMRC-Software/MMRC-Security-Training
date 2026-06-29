import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';

const SafetyRenewals = () => {
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        internalTrainerService.getPendingRenewals()
            .then(setPending)
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const handleVerify = async (id, verified) => {
        await internalTrainerService.verifyRenewal(id, { verified });
        setPending(pending.filter(r => r._id !== id));
    };

    if (loading) {
        return (
            <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Pending Renewal Verifications</h2>
            {pending.length === 0 ? (
                <p className="text-gray-500 text-center py-8 bg-white rounded-lg shadow">No pending renewals.</p>
            ) : (
                <div className="space-y-4">
                    {pending.map(r => (
                        <div key={r._id} className="bg-white p-5 rounded-lg shadow-md border-l-4 border-blue-500 hover:shadow-lg transition">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                <div>
                                    <p className="text-lg font-semibold text-gray-800">
                                        {r.employee?.firstName} {r.employee?.lastName}
                                    </p>
                                    <div className="mt-1 space-y-1 text-sm text-gray-600">
                                        <p><span className="font-medium">Requested by:</span> {r.requestedBy?.name || 'Unknown'}</p>
                                        <p><span className="font-medium">Validity:</span> {r.validityMonths} months</p>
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
                                        onClick={() => handleVerify(r._id, true)}
                                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition flex items-center"
                                    >
                                        ✓ Verify
                                    </button>
                                    <button
                                        onClick={() => handleVerify(r._id, false)}
                                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition flex items-center"
                                    >
                                        ✕ Reject
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SafetyRenewals;