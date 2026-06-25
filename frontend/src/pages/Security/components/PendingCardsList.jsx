const PendingCardsList = ({ nominations, onRequestCorrection, onIssue }) => {
    if (!nominations.length) return <p className="text-gray-500">No pending cards.</p>;

    return (
        <div className="bg-white shadow overflow-hidden rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {nominations.map((n) => (
                    <tr key={n._id}>
                        <td className="px-6 py-4">{n.employee?.firstName} {n.employee?.lastName}</td>
                        <td className="px-6 py-4">{n.schedule?.title}</td>
                        <td className="px-6 py-4 space-x-2">
                            <button onClick={() => onRequestCorrection(n)} className="text-yellow-600 hover:underline">Correction</button>
                            <button onClick={() => onIssue(n)} className="text-blue-600 hover:underline">Issue Card</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default PendingCardsList;