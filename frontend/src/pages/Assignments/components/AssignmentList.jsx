const AssignmentList = ({ assignments, onDelete }) => (
    <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {assignments.map((a) => (
                <tr key={a._id}>
                    <td className="px-6 py-4">{a.employee?.firstName} {a.employee?.lastName}</td>
                    <td className="px-6 py-4">{a.session?.title}</td>
                    <td className="px-6 py-4">{a.status}</td>
                    <td className="px-6 py-4">
                        <button onClick={() => onDelete(a._id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);
export default AssignmentList;