import { useState } from 'react';
import * as securityService from '../../../services/securityService';

const RenewCard = ({ card, onClose }) => {
    const [renewalDate, setRenewalDate] = useState('');
    const [validityMonths, setValidityMonths] = useState(12);
    const [issuingAuthority, setIssuingAuthority] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        await securityService.renewCard(card._id, { renewalDate, validityMonths, issuingAuthority });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Renew Card for {card.name}</h3>
                <form onSubmit={handleSubmit}>
                    <input type="date" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} className="w-full border p-2 rounded mt-2" required />
                    <input type="number" value={validityMonths} onChange={(e) => setValidityMonths(Number(e.target.value))} placeholder="Validity (months)" className="w-full border p-2 rounded mt-2" required min="1" />
                    <input type="text" value={issuingAuthority} onChange={(e) => setIssuingAuthority(e.target.value)} placeholder="Issuing Authority" className="w-full border p-2 rounded mt-2" required />
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Renew</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RenewCard;