import { useState, useEffect } from 'react';
import * as assignmentService from '../../services/assignmentService';
import AssignmentList from './components/AssignmentList';
import AssignForm from './components/AssignForm';

const Assignments = () => {
    const [assignments, setAssignments] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const fetchAssignments = async () => {
        const data = await assignmentService.getAssignments();
        setAssignments(data);
    };

    useEffect(() => { fetchAssignments(); }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete assignment?')) {
            await assignmentService.deleteAssignment(id);
            fetchAssignments();
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Training Assignments</h2>
                <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded">Assign Employees</button>
            </div>
            <AssignmentList assignments={assignments} onDelete={handleDelete} />
            {showForm && <AssignForm onClose={() => { setShowForm(false); fetchAssignments(); }} />}
        </div>
    );
};

export default Assignments;