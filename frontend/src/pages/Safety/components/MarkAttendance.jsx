import { useState } from 'react';
import * as safetyService from '../../../services/safetyService';

const MarkAttendance = ({ nomination, onClose }) => {
    const [attendanceStatus, setAttendanceStatus] = useState('present');
    const [marks, setMarks] = useState('');
    const [error, setError] = useState('');
    const isPIC = nomination.trainingType === 'PIC';

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = { attendanceStatus };
        if (isPIC) {
            const num = Number(marks);
            if (!marks || isNaN(num) || num < 0 || num > 100) {
                setError('Please enter a valid mark between 0 and 100');
                return;
            }
            payload.marks = num;
        }
        await safetyService.markAttendance(nomination._id, payload);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Mark Attendance</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Status</label>
                        <select
                            value={attendanceStatus}
                            onChange={(e) => setAttendanceStatus(e.target.value)}
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="present">✅ Present</option>
                            <option value="absent">❌ Absent</option>
                        </select>
                    </div>

                    {isPIC && (
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Marks (0–100)
                            </label>
                            <input
                                type="number"
                                value={marks}
                                onChange={(e) => {
                                    setMarks(e.target.value);
                                    setError('');
                                }}
                                placeholder="e.g. 85"
                                className={`w-full border ${error ? 'border-red-500' : 'border-gray-300'} rounded-md p-2 focus:ring-blue-500 focus:border-blue-500`}
                                min="0"
                                max="100"
                                required
                            />
                            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
                        </div>
                    )}

                    <div className="flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition"
                        >
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MarkAttendance;