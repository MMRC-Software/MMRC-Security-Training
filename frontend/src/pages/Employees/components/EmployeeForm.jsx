import { useState, useEffect } from 'react';
import * as empService from '../../../services/employeeService';
import * as deptService from '../../../services/departmentService';

const EmployeeForm = ({ initialData, onClose }) => {
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '', bloodGroup: '', jobTitle: '', contractorName: '', workLocation: '', department: '' });
    const [departments, setDepartments] = useState([]);

    useEffect(() => {
        if (initialData) setForm(initialData);
        deptService.getDepartments().then(setDepartments).catch(() => {});
    }, [initialData]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (initialData?._id) {
            await empService.updateEmployee(initialData._id, form);
        } else {
            // department id is required to create; we'll take from form.department
            await empService.createEmployee(form.department, form);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">{initialData ? 'Edit' : 'Add'} Employee</h3>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-2 gap-2">
                        <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First Name" className="border p-2 rounded" required />
                        <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last Name" className="border p-2 rounded" required />
                    </div>
                    <input name="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full border p-2 rounded mt-2" required />
                    <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" className="w-full border p-2 rounded mt-2" required />
                    <input name="dateOfBirth" type="date" value={form.dateOfBirth?.slice(0,10)} onChange={handleChange} className="w-full border p-2 rounded mt-2" required />
                    <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="w-full border p-2 rounded mt-2">
                        <option value="">Blood Group</option>
                        {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                    <input name="jobTitle" value={form.jobTitle} onChange={handleChange} placeholder="Job Title" className="w-full border p-2 rounded mt-2" required />
                    <input name="contractorName" value={form.contractorName} onChange={handleChange} placeholder="Contractor Name" className="w-full border p-2 rounded mt-2" />
                    <input name="workLocation" value={form.workLocation} onChange={handleChange} placeholder="Work Location" className="w-full border p-2 rounded mt-2" required />
                    <select name="department" value={form.department} onChange={handleChange} className="w-full border p-2 rounded mt-2" required>
                        <option value="">Department</option>
                        {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                    </select>
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmployeeForm;