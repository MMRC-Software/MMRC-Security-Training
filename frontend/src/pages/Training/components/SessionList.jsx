const SessionList = ({ sessions, onEdit, onDelete }) => (
    <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">End</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {sessions.map((s) => (
                <tr key={s._id}>
                    <td className="px-6 py-4">{s.title}</td>
                    <td className="px-6 py-4">{new Date(s.startDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{new Date(s.endDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{s.location}</td>
                    <td className="px-6 py-4">{s.capacity}</td>
                    <td className="px-6 py-4 space-x-2">
                        <button onClick={() => onEdit(s)} className="text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => onDelete(s._id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);
export default SessionList;