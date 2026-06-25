const ScheduleList = ({ schedules, onEdit, onDelete }) => {
    if (!schedules.length) return <p className="text-gray-500">No schedules created yet.</p>;

    return (
        <div className="bg-white shadow overflow-hidden rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">End</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nomination Window</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {schedules.map((s) => (
                    <tr key={s._id}>
                        <td className="px-6 py-4">{s.title}</td>
                        <td className="px-6 py-4">{new Date(s.startDate).toLocaleString()}</td>
                        <td className="px-6 py-4">{new Date(s.endDate).toLocaleString()}</td>
                        <td className="px-6 py-4">{s.location}</td>
                        <td className="px-6 py-4">{s.capacity}</td>
                        <td className="px-6 py-4">
                            {new Date(s.nominationStartDate).toLocaleString()} - {new Date(s.nominationEndDate).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded text-xs ${
                    s.status === 'draft' ? 'bg-gray-200' :
                        s.status === 'nomination_open' ? 'bg-green-200' :
                            s.status === 'nomination_closed' ? 'bg-yellow-200' :
                                s.status === 'in_progress' ? 'bg-blue-200' :
                                    s.status === 'completed' ? 'bg-purple-200' :
                                        'bg-red-200'
                }`}>
                  {s.status}
                </span>
                        </td>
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
};

export default ScheduleList;