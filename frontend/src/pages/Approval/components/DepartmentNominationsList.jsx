const DepartmentNominationsList = ({ nominations }) => {
    if (!nominations.length) return <p className="text-gray-500">No approved nominations yet.</p>;

    return (
        <div className="bg-white shadow overflow-hidden rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nominator</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {nominations.map((n) => (
                    <tr key={n._id}>
                        <td className="px-6 py-4">{n.employee?.firstName} {n.employee?.lastName}</td>
                        <td className="px-6 py-4">{n.schedule?.title}</td>
                        <td className="px-6 py-4">{n.nominatedBy?.name}</td>
                        <td className="px-6 py-4">{n.status}</td>
                        <td className="px-6 py-4">{n.attendanceStatus || 'Not marked'}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default DepartmentNominationsList;