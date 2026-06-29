const PendingCardsList = ({ nominations, onRequestCorrection, onIssue }) => {
    if (!nominations.length) {
        return <p className="text-gray-500 text-center py-4">No pending cards.</p>;
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {nominations.map((n) => (
                        <tr key={n._id} className="hover:bg-gray-50 transition">
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                {n.employee?.firstName} {n.employee?.lastName}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{n.schedule?.title || '—'}</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium space-x-2">
                                <button
                                    onClick={() => onRequestCorrection(n)}
                                    className="inline-flex items-center text-yellow-600 hover:text-yellow-900 hover:underline transition"
                                >
                                    ✏️ Correction
                                </button>
                                <button
                                    onClick={() => onIssue(n)}
                                    className="inline-flex items-center text-blue-600 hover:text-blue-900 hover:underline transition"
                                >
                                    🪪 Issue Card
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PendingCardsList;