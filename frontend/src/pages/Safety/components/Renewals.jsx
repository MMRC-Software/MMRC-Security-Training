import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';

const SafetyRenewals = () => {
    const [pending, setPending] = useState([]);

    useEffect(() => {
        internalTrainerService.getPendingRenewals().then(setPending).catch(() => {});
    }, []);

    const handleVerify = async (id, verified) => {
        await internalTrainerService.verifyRenewal(id, { verified });
        setPending(pending.filter(r => r._id !== id));
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Pending Renewal Verifications</h2>
            {pending.length === 0 && <p className="text-gray-500">No pending renewals.</p>}
            {pending.map(r => (
                <div key={r._id} className="bg-white p-4 rounded shadow mb-2">
                    <p><strong>Employee:</strong> {r.employee?.firstName} {r.employee?.lastName}</p>
                    <p><strong>Requested by:</strong> {r.requestedBy?.name}</p>
                    <p><strong>Validity:</strong> {r.validityMonths} months</p>
                    <button onClick={() => handleVerify(r._id, true)} className="bg-green-600 text-white px-3 py-1 rounded mr-2">Verify</button>
                    <button onClick={() => handleVerify(r._id, false)} className="bg-red-600 text-white px-3 py-1 rounded">Reject</button>
                </div>
            ))}
        </div>
    );
};
export default SafetyRenewals;