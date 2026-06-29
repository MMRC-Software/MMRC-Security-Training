const AttendanceList = ({ nominations, onMark, onUploadPhoto }) => (
    <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {nominations.map((n) => (
                <tr key={n._id}>
                    <td className="px-6 py-4">{n.employee?.firstName} {n.employee?.lastName}</td>
                    <td className="px-6 py-4">{n.schedule?.title}</td>
                    <td className="px-6 py-4">{n.trainingType}</td>
                    <td className="px-6 py-4">{n.status}</td>
                    <td className="px-6 py-4">{n.attendanceStatus || 'Not marked'}</td>
                    <td className="px-6 py-4 space-x-2">
                        <button onClick={() => onMark(n)} className="text-blue-600 hover:underline">Mark</button>
                        <button onClick={() => onUploadPhoto(n)} className="text-green-600 hover:underline">Upload Photo</button>
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);
export default AttendanceList;