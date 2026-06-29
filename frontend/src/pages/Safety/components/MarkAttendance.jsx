import { useState } from 'react';
import * as safetyService from '../../../services/safetyService';

const MarkAttendance = ({ nomination, onClose }) => {
    const [attendanceStatus, setAttendanceStatus] = useState('present');
    const [marks, setMarks] = useState('');

    const isPIC = nomination.trainingType === 'PIC';

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = { attendanceStatus };
        if (isPIC) {
            if (!marks || isNaN(marks) || marks < 0 || marks > 100) {
                alert('Please enter a valid mark between 0 and 100');
                return;
            }
            payload.marks = Number(marks);
        }
        await safetyService.markAttendance(nomination._id, payload);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
                <h3 className="text-lg font-bold mb-4">Mark Attendance</h3>
                <form onSubmit={handleSubmit}>
                    <select
                        value={attendanceStatus}
                        onChange={(e) => setAttendanceStatus(e.target.value)}
                        className="w-full border p-2 rounded mt-2"
                    >
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                    </select>

                    {isPIC && (
                        <div className="mt-2">
                            <label className="block text-sm font-medium">Marks (0-100)</label>
                            <input
                                type="number"
                                value={marks}
                                onChange={(e) => setMarks(e.target.value)}
                                placeholder="Enter marks"
                                className="w-full border p-2 rounded"
                                min="0"
                                max="100"
                                required
                            />
                        </div>
                    )}

                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MarkAttendance;