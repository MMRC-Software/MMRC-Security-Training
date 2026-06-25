import { useState, useEffect } from 'react';
import * as empService from '../../services/employeeService';
import EmployeeList from './components/EmployeeList';
import EmployeeForm from './components/EmployeeForm';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const fetchEmployees = async () => {
        const data = await empService.getEmployees();
        setEmployees(data);
    };

    useEffect(() => { fetchEmployees(); }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete employee?')) {
            await empService.deleteEmployee(id);
            fetchEmployees();
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Employees</h2>
                <button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-blue-600 text-white px-4 py-2 rounded">Add Employee</button>
            </div>
            <EmployeeList employees={employees} onEdit={(emp) => { setEditing(emp); setShowForm(true); }} onDelete={handleDelete} />
            {showForm && (
                <EmployeeForm
                    initialData={editing}
                    onClose={() => { setShowForm(false); setEditing(null); fetchEmployees(); }}
                />
            )}
        </div>
    );
};

export default Employees;