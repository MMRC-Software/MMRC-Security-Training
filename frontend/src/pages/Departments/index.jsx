import { useState, useEffect } from 'react';
import * as deptService from '../../services/departmentService';
import DepartmentList from './components/DepartmentList';
import DepartmentForm from './components/DepartmentForm';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const fetchDepartments = async () => {
        const data = await deptService.getDepartments();
        setDepartments(data);
    };

    useEffect(() => { fetchDepartments(); }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete department?')) {
            await deptService.deleteDepartment(id);
            fetchDepartments();
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Departments</h2>
                <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded">Add Department</button>
            </div>
            <DepartmentList departments={departments} onEdit={(d) => { setEditing(d); setShowForm(true); }} onDelete={handleDelete} />
            {showForm && <DepartmentForm initialData={editing} onClose={() => { setShowForm(false); setEditing(null); fetchDepartments(); }} />}
        </div>
    );
};

export default Departments;