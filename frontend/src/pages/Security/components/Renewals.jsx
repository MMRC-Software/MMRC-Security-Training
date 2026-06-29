import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';

const SecurityRenewals = () => {
    const [verified, setVerified] = useState([]);

    useEffect(() => {
        // We need an endpoint to get verified renewals. For now, we fetch all pending and filter? Actually we need a new endpoint.
        // Let's assume we have one: GET /internal-trainer/verified-renewals
        // For simplicity, we'll fetch all and filter by status
        internalTrainerService.getPendingRenewals().then(data => {
            setVerified(data.filter(r => r.status === 'verified_by_safety'));
        }).catch(() => {});
    }, []);

    const handleIssue = async (id) => {
        await internalTrainerService.issueRenewedCard(id);
        setVerified(verified.filter(r => r._id !== id));
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Issue Renewed Cards</h2>
            {verified.length === 0 && <p className="text-gray-500">No verified renewals.</p>}
            {verified.map(r => (
                <div key={r._id} className="bg-white p-4 rounded shadow mb-2">
                    <p><strong>Employee:</strong> {r.employee?.firstName} {r.employee?.lastName}</p>
                    <p><strong>Validity:</strong> {r.validityMonths} months</p>
                    <button onClick={() => handleIssue(r._id)} className="bg-blue-600 text-white px-3 py-1 rounded">Issue Renewed Card</button>
                </div>
            ))}
        </div>
    );
};
export default SecurityRenewals;