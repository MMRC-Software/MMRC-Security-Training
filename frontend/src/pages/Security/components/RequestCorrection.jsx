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
        if (selectedFields.length === 0) return alert('Select at least one field');
        await securityService.requestCorrection(nomination._id, { requestedFields: selectedFields, remarks });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Request Correction</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">Fields to correct:</label>
                        {fields.map(f => (
                            <label key={f} className="block">
                                <input type="checkbox" checked={selectedFields.includes(f)} onChange={() => toggleField(f)} className="mr-2" />
                                {f}
                            </label>
                        ))}
                    </div>
                    <textarea
                        placeholder="Remarks / Reason"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        className="w-full border p-2 rounded mt-2"
                        rows="3"
                    />
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-yellow-600 text-white rounded">Request Correction</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RequestCorrection;