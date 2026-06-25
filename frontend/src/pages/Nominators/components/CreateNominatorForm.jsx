import { useState } from 'react';
import * as deptService from '../../../services/departmentService';

const CreateNominatorForm = ({ onClose }) => {
    const [form, setForm] = useState({ email: '', password: '', name: '' });

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await deptService.createNominator(form);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Create Nominator</h3>
                <form onSubmit={handleSubmit}>
                    <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name" className="w-full border p-2 rounded mt-2" required />
                    <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full border p-2 rounded mt-2" required />
                    <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" className="w-full border p-2 rounded mt-2" required />
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateNominatorForm;