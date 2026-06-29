import { useState } from 'react';
import * as securityService from '../../../services/securityService';

const RequestCorrection = ({ nomination, onClose }) => {
    const fields = ['dateOfBirth', 'aadharPhoto', 'panPhoto', 'photo', 'phone', 'email', 'workLocation'];
    const [selectedFields, setSelectedFields] = useState([]);
    const [remarks, setRemarks] = useState('');

    const toggleField = (field) => {
        setSelectedFields(prev =>
            prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedFields.length === 0) {
            alert('Please select at least one field to correct.');
            return;
        }
        await securityService.requestCorrection(nomination._id, { requestedFields: selectedFields, remarks });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-auto overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-xl font-bold text-gray-800">Request Correction</h3>
                    <p className="text-sm text-gray-500 mt-1">
                        For {nomination.employee?.firstName} {nomination.employee?.lastName}
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Fields to correct:</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {fields.map((f) => (
                                <label key={f} className="flex items-center space-x-2 text-sm text-gray-700">
                                    <input
                                        type="checkbox"
                                        checked={selectedFields.includes(f)}
                                        onChange={() => toggleField(f)}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <span className="capitalize">{f.replace(/([A-Z])/g, ' $1').trim()}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Remarks / Reason</label>
                        <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            rows="3"
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Why is correction needed?"
                        />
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
                            className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-md transition flex items-center"
                        >
                            <span className="mr-1">✏️</span> Request Correction
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RequestCorrection;