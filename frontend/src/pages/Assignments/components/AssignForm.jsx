import { useState, useEffect } from 'react';
import * as assignmentService from '../../../services/assignmentService';
import * as employeeService from '../../../services/employeeService';
import * as trainingService from '../../../services/trainingService';

const AssignForm = ({ onClose }) => {
    const [sessionId, setSessionId] = useState('');
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [sessions, setSessions] = useState([]);

    useEffect(() => {
        employeeService.getEmployees().then(setEmployees).catch(() => {});
        trainingService.getSessions().then(setSessions).catch(() => {});
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        await assignmentService.assignEmployees({ sessionId, employeeIds: selectedEmployees });
        onClose();
    };

    const toggleEmployee = (id) => {
        setSelectedEmployees(prev =>
            prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
        );
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Assign Employees to Training</h3>
                <form onSubmit={handleSubmit}>
                    <select value={sessionId} onChange={(e) => setSessionId(e.target.value)} className="w-full border p-2 rounded mt-2" required>
                        <option value="">Select Session</option>
                        {sessions.map(s => <option key={s._id} value={s._id}>{s.title}</option>)}
                    </select>
                    <div className="mt-2 max-h-48 overflow-y-auto border p-2">
                        {employees.map(emp => (
                            <label key={emp._id} className="block">
                                <input type="checkbox" checked={selectedEmployees.includes(emp._id)} onChange={() => toggleEmployee(emp._id)} className="mr-2" />
                                {emp.firstName} {emp.lastName}
                            </label>
                        ))}
                    </div>
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Assign</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignForm;