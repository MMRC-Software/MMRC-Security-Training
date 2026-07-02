const AttendanceList = ({ nominations, loading, onUploadPhoto }) => {
    if (loading) {
        return (
            <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (nominations.length === 0) {
        return <p className="text-gray-500 text-center py-8">No nominations found.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marks</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pass/Fail</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {nominations.map((n) => (
                    <tr key={n._id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {n.employee?.firstName} {n.employee?.lastName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{n.schedule?.title || '—'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                n.trainingType === 'PIC' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                                {n.trainingType}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                n.status === 'nominated' ? 'bg-gray-100 text-gray-800' :
                                    n.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                                        n.status === 'attended' ? 'bg-green-100 text-green-800' :
                                            n.status === 'absent' ? 'bg-red-100 text-red-800' :
                                                n.status === 'ready_for_card' ? 'bg-yellow-100 text-yellow-800' :
                                                    n.status === 'card_issued' ? 'bg-purple-100 text-purple-800' :
                                                        n.status === 'correction_requested' ? 'bg-orange-100 text-orange-800' :
                                                            'bg-gray-100 text-gray-600'
                            }`}>
                                {n.status.replace(/_/g, ' ')}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {n.attendanceStatus ? (
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                    n.attendanceStatus === 'present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                    {n.attendanceStatus}
                                </span>
                            ) : (
                                <span className="text-gray-400">Not marked</span>
                            )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {n.trainingType === 'PIC' ? (n.marks ?? '—') : '—'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            {n.trainingType === 'PIC' ? (
                                n.isPassed ? '✅ Passed' : (n.marks !== undefined ? '❌ Failed' : '—')
                            ) : '—'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                                onClick={() => onUploadPhoto(n)}
                                className="text-green-600 hover:text-green-900 hover:underline transition"
                            >
                                📷 Photo
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default AttendanceList;