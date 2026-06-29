import { useState } from 'react';

const NominateForm = ({ schedules, onSubmit }) => {
    const [scheduleId, setScheduleId] = useState('');
    const [employees, setEmployees] = useState([
        {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            dateOfBirth: '',
            jobTitle: '',
            workLocation: '',
            trainingType: 'COA',
            aadharPhoto: null,
            panPhoto: null,
            photo: null,
        },
    ]);

    const addEmployee = () => {
        setEmployees([
            ...employees,
            {
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                dateOfBirth: '',
                jobTitle: '',
                workLocation: '',
                trainingType: 'COA',
                aadharPhoto: null,
                panPhoto: null,
                photo: null,
            },
        ]);
    };

    const removeEmployee = (index) => {
        if (employees.length > 1) {
            const updated = [...employees];
            updated.splice(index, 1);
            setEmployees(updated);
        }
    };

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
        const payload = {
            scheduleId,
            employees: employees.map((emp) => ({
                ...emp,
                aadharPhoto: emp.aadharPhoto?.name || '',
                panPhoto: emp.panPhoto?.name || '',
                photo: emp.photo?.name || '',
            })),
        };
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Schedule Picker */}
            <div className="bg-white/90 backdrop-blur-md p-6 border border-gray-200 rounded-2xl shadow-[0_2px_10px_-3px_rgba(0,0,0,0.03)]">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Program Schedule</label>
                <select
                    value={scheduleId}
                    onChange={(e) => setScheduleId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors appearance-none"
                    required
                >
                    <option value="">Choose a schedule...</option>
                    {schedules.map((s) => (
                        <option key={s._id} value={s._id}>
                            {s.title}
                        </option>
                    ))}
                </select>
            </div>

            {/* Employee Records */}
            <div className="space-y-4">
                {employees.map((emp, idx) => (
                    <div
                        key={idx}
                        className="bg-white/90 backdrop-blur-md p-6 border border-gray-200 rounded-2xl shadow-[0_2px_10px_-3px_rgba(0,0,0,0.03)] relative transition-all"
                    >
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100">
                            <h5 className="text-base font-semibold text-gray-900">Employee Profile #{idx + 1}</h5>
                            {employees.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeEmployee(idx)}
                                    className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-md hover:bg-gray-50"
                                    title="Remove employee"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        {/* Input Grid Matrix */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">First Name</label>
                                <input
                                    type="text"
                                    placeholder="John"
                                    value={emp.firstName}
                                    onChange={(e) => handleChange(idx, 'firstName', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Last Name</label>
                                <input
                                    type="text"
                                    placeholder="Doe"
                                    value={emp.lastName}
                                    onChange={(e) => handleChange(idx, 'lastName', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    placeholder="johndoe@company.com"
                                    value={emp.email}
                                    onChange={(e) => handleChange(idx, 'email', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number</label>
                                <input
                                    type="tel"
                                    placeholder="+1 (555) 000-0000"
                                    value={emp.phone}
                                    onChange={(e) => handleChange(idx, 'phone', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Date of Birth</label>
                                <input
                                    type="date"
                                    value={emp.dateOfBirth}
                                    onChange={(e) => handleChange(idx, 'dateOfBirth', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Job Title</label>
                                <input
                                    type="text"
                                    placeholder="Software Engineer"
                                    value={emp.jobTitle}
                                    onChange={(e) => handleChange(idx, 'jobTitle', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Work Location</label>
                                <input
                                    type="text"
                                    placeholder="HQ - New York"
                                    value={emp.workLocation}
                                    onChange={(e) => handleChange(idx, 'workLocation', e.target.value)}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Training Track</label>
                                <select
                                    value={emp.trainingType}
                                    onChange={(e) => handleChange(idx, 'trainingType', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 transition-colors appearance-none"
                                >
                                    <option value="COA">COA</option>
                                    <option value="PIC">PIC</option>
                                    <option value="Others">Others</option>
                                </select>
                            </div>
                        </div>

                        {/* Standard Document Upload Section */}
                        <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Identity Copy (Aadhar)</label>
                                <input
                                    type="file"
                                    onChange={(e) => handleFileChange(idx, 'aadharPhoto', e.target.files[0])}
                                    className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-gray-100 file:text-gray-800 hover:file:bg-gray-200 cursor-pointer"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Tax Card Copy (PAN)</label>
                                <input
                                    type="file"
                                    onChange={(e) => handleFileChange(idx, 'panPhoto', e.target.files[0])}
                                    className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-gray-100 file:text-gray-800 hover:file:bg-gray-200 cursor-pointer"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Profile Photo</label>
                                <input
                                    type="file"
                                    onChange={(e) => handleFileChange(idx, 'photo', e.target.files[0])}
                                    className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-gray-100 file:text-gray-800 hover:file:bg-gray-200 cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Form Footer Action Bar */}
            <div className="flex items-center justify-between pt-2">
                <button
                    type="button"
                    onClick={addEmployee}
                    className="inline-flex items-center gap-2 bg-white border border-gray-300 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Add Employee Record
                </button>
                <button
                    type="submit"
                    className="bg-gray-900 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-black transition-colors"
                >
                    Submit Nomination
                </button>
            </div>
        </form>
    );
};

export default NominateForm;