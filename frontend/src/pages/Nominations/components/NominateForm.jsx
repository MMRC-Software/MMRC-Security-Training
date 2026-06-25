import { useState } from 'react';

const NominateForm = ({ schedules, onSubmit }) => {
    const [scheduleId, setScheduleId] = useState('');
    const [employees, setEmployees] = useState([{ firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '', jobTitle: '', workLocation: '', aadharPhoto: null, panPhoto: null, photo: null }]);

    const addEmployee = () => setEmployees([...employees, { firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '', jobTitle: '', workLocation: '', aadharPhoto: null, panPhoto: null, photo: null }]);

    const handleChange = (index, field, value) => {
        const updated = [...employees];
        updated[index][field] = value;
        setEmployees(updated);
    };

    const handleFileChange = (index, field, file) => {
        const updated = [...employees];
        updated[index][field] = file;
        setEmployees(updated);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Convert files to base64 or just send as FormData? For simplicity, we'll send JSON with file names; actual upload handled separately.
        // For now, we'll send employee data without files (assuming they are URLs or we handle upload separately)
        // Better: we can use FormData, but we'll keep it simple: send JSON with file names.
        const payload = { scheduleId, employees: employees.map(emp => ({ ...emp, aadharPhoto: emp.aadharPhoto?.name, panPhoto: emp.panPhoto?.name, photo: emp.photo?.name })) };
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow">
            <select value={scheduleId} onChange={(e) => setScheduleId(e.target.value)} className="w-full border p-2 rounded mb-4" required>
                <option value="">Select Schedule</option>
                {schedules.map(s => <option key={s._id} value={s._id}>{s.title}</option>)}
            </select>
            {employees.map((emp, idx) => (
                <div key={idx} className="border p-2 rounded mb-2">
                    <h5 className="font-bold">Employee {idx+1}</h5>
                    <div className="grid grid-cols-2 gap-2">
                        <input placeholder="First Name" value={emp.firstName} onChange={(e) => handleChange(idx, 'firstName', e.target.value)} required />
                        <input placeholder="Last Name" value={emp.lastName} onChange={(e) => handleChange(idx, 'lastName', e.target.value)} required />
                    </div>
                    <input placeholder="Email" type="email" value={emp.email} onChange={(e) => handleChange(idx, 'email', e.target.value)} className="w-full border p-1 rounded" required />
                    <input placeholder="Phone" value={emp.phone} onChange={(e) => handleChange(idx, 'phone', e.target.value)} className="w-full border p-1 rounded" required />
                    <input placeholder="Date of Birth" type="date" value={emp.dateOfBirth} onChange={(e) => handleChange(idx, 'dateOfBirth', e.target.value)} className="w-full border p-1 rounded" required />
                    <input placeholder="Job Title" value={emp.jobTitle} onChange={(e) => handleChange(idx, 'jobTitle', e.target.value)} className="w-full border p-1 rounded" required />
                    <input placeholder="Work Location" value={emp.workLocation} onChange={(e) => handleChange(idx, 'workLocation', e.target.value)} className="w-full border p-1 rounded" required />
                    <div>
                        <label>Aadhar Photo</label>
                        <input type="file" onChange={(e) => handleFileChange(idx, 'aadharPhoto', e.target.files[0])} />
                    </div>
                    <div>
                        <label>PAN Photo</label>
                        <input type="file" onChange={(e) => handleFileChange(idx, 'panPhoto', e.target.files[0])} />
                    </div>
                    <div>
                        <label>Photo</label>
                        <input type="file" onChange={(e) => handleFileChange(idx, 'photo', e.target.files[0])} />
                    </div>
                </div>
            ))}
            <button type="button" onClick={addEmployee} className="bg-gray-200 px-3 py-1 rounded">Add Employee</button>
            <button type="submit" className="ml-2 bg-blue-600 text-white px-4 py-2 rounded">Submit Nomination</button>
        </form>
    );
};

export default NominateForm;