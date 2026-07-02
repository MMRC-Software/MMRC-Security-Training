const DepartmentNominationsList = ({ nominations }) => {
    if (!nominations.length) {
        return <p className="text-gray-500 text-center py-4">No nominations found.</p>;
    }

    const statusColor = (status) => {
        switch (status) {
            case 'nominated': return 'bg-yellow-100 text-yellow-800';
            case 'approved': return 'bg-blue-100 text-blue-800';
            case 'attended': return 'bg-green-100 text-green-800';
            case 'absent': return 'bg-red-100 text-red-800';
            case 'ready_for_card': return 'bg-indigo-100 text-indigo-800';
            case 'card_issued': return 'bg-purple-100 text-purple-800';
            case 'correction_requested': return 'bg-orange-100 text-orange-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nominator</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {nominations.map((n) => (
                        <tr key={n._id} className="hover:bg-gray-50 transition">
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                {n.employee?.firstName} {n.employee?.lastName}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{n.schedule?.title || '—'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{n.nominatedBy?.name || 'Unknown'}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(n.status)}`}>
                                    {n.status?.replace(/_/g, ' ') || 'Pending'}
                                </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                                {n.attendanceStatus ? (
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        n.attendanceStatus === 'present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                        {n.attendanceStatus}
                                    </span>
                                ) : (
                                    <span className="text-gray-400 text-sm">Not marked</span>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DepartmentNominationsList;