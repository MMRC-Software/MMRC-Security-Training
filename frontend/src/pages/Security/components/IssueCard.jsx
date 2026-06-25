import { useState } from 'react';
import * as securityService from '../../../services/securityService';

const IssueCard = ({ nomination, onClose }) => {
    const [validityMonths, setValidityMonths] = useState(12);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validityMonths || validityMonths < 1) return alert('Enter valid months');
        await securityService.issueCard(nomination._id, { validityMonths });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Issue Card for {nomination.employee?.firstName} {nomination.employee?.lastName}</h3>
                <form onSubmit={handleSubmit}>
                    <input
                        type="number"
                        value={validityMonths}
                        onChange={(e) => setValidityMonths(Number(e.target.value))}
                        placeholder="Validity (months)"
                        className="w-full border p-2 rounded mt-2"
                        required
                        min="1"
                    />
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Issue Card</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default IssueCard;