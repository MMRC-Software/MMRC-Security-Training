import { useState } from 'react';
import * as securityService from '../../../services/securityService';

const RenewCard = ({ card, onClose }) => {
    const [renewalDate, setRenewalDate] = useState('');
    const [validityMonths, setValidityMonths] = useState(12);
    const [issuingAuthority, setIssuingAuthority] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!renewalDate || !validityMonths || !issuingAuthority) {
            alert('Please fill all fields.');
            return;
        }
        await securityService.renewCard(card._id, { renewalDate, validityMonths, issuingAuthority });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-auto overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-xl font-bold text-gray-800">Renew Card</h3>
                    <p className="text-sm text-gray-500 mt-1">For {card.name}</p>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Renewal Date</label>
                        <input
                            type="date"
                            value={renewalDate}
                            onChange={(e) => setRenewalDate(e.target.value)}
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Validity (months)</label>
                        <input
                            type="number"
                            value={validityMonths}
                            onChange={(e) => setValidityMonths(Number(e.target.value))}
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                            min="1"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Issuing Authority</label>
                        <input
                            type="text"
                            value={issuingAuthority}
                            onChange={(e) => setIssuingAuthority(e.target.value)}
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g., Security Department"
                            required
                        />
                    </div>
                    <div className="flex justify-end space-x-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition flex items-center"
                        >
                            <span className="mr-1">🔄</span> Renew Card
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RenewCard;