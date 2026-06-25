import { useState, useEffect } from 'react';
import * as deptService from '../../../services/departmentService';

const DepartmentForm = ({ initialData, onClose }) => {
    const [form, setForm] = useState({ name: '' });

    useEffect(() => {
        if (initialData) setForm({ name: initialData.name });
    }, [initialData]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (initialData?._id) {
            await deptService.updateDepartment(initialData._id, form);
        } else {
            await deptService.createDepartment(form);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">{initialData ? 'Edit' : 'Add'} Department</h3>
                <form onSubmit={handleSubmit}>
                    <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Department Name"
                        className="w-full border p-2 rounded mt-2"
                        required
                    />
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DepartmentForm;