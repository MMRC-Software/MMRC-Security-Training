import { useState } from 'react';
import * as securityService from '../../../services/securityService';

const IssueCard = ({ nomination, onClose }) => {
    const [validityMonths, setValidityMonths] = useState(12);

    const handleSubmit = async (e) => {
        e.preventDefault();
        /*if (!validityMonths || validityMonths < 1) {
            alert('Please enter a valid number of months (minimum 1).');
            return;
        }*/
        await securityService.issueCard(nomination._id, { validityMonths });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-auto overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-xl font-bold text-gray-800">Issue Card</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        For {nomination.employee?.firstName} {nomination.employee?.lastName}
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Validity (months)
                        </label>
                        <input
                            type="number"
                            value={validityMonths}
                            onChange={(e) => setValidityMonths(Number(e.target.value))}
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                            required
                            min="0"
                        />
                        <p className="mt-1 text-xs text-gray-500">Enter the number of months the card will be valid.</p>
                    </div>
                    <div className="flex justify-end space-x-3">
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
                            <span className="mr-1">🪪</span> Issue Card
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default IssueCard;