import { useState } from 'react';
import * as internalTrainerService from '../../../services/internalTrainerService';

const RenewalRequestForm = ({ employees }) => {
    const [selected, setSelected] = useState([]);
    const [validityMonths, setValidityMonths] = useState(12);

    const toggleSelect = (id) => {
        setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selected.length === 0) return alert('Select at least one employee');
        await internalTrainerService.requestRenewal({ employeeIds: selected, validityMonths });
        alert('Renewal requests sent');
        setSelected([]);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow">
            <h3 className="font-bold">Select Employees for Renewal</h3>
            <div className="max-h-64 overflow-y-auto border p-2 my-2">
                {employees.map(emp => (
                    <label key={emp._id} className="block">
                        <input type="checkbox" checked={selected.includes(emp._id)} onChange={() => toggleSelect(emp._id)} className="mr-2" />
                        {emp.firstName} {emp.lastName} ({emp.email})
                    </label>
                ))}
            </div>
            <input type="number" value={validityMonths} onChange={(e) => setValidityMonths(Number(e.target.value))} placeholder="Validity (months)" className="border p-2 rounded" required min="1" />
            <button type="submit" className="ml-2 bg-blue-600 text-white px-4 py-2 rounded">Request Renewal</button>
        </form>
    );
};
export default RenewalRequestForm;