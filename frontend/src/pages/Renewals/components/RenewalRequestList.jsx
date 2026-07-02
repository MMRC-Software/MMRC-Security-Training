const RenewalRequestList = ({ requests }) => {
    if (!requests.length) {
        return <p className="text-gray-500 text-center py-4">No renewal requests yet.</p>;
    }

    const sorted = [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const getStatusBadge = (status) => {
        const config = {
            pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '⏳', label: 'Pending' },
            approved_by_head: { bg: 'bg-blue-100', text: 'text-blue-800', icon: '✅', label: 'Approved by Head' },
            card_issued: { bg: 'bg-green-100', text: 'text-green-800', icon: '🪪', label: 'Card Issued' },
            rejected: { bg: 'bg-red-100', text: 'text-red-800', icon: '❌', label: 'Rejected' },
        };
        const cfg = config[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: '🔹', label: status.replace(/_/g, ' ') };
        return (
            <span className={`px-2 py-0.5 inline-flex items-center text-xs leading-5 font-semibold rounded-full ${cfg.bg} ${cfg.text}`}>
                <span className="mr-1">{cfg.icon}</span>
                {cfg.label}
            </span>
        );
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Validity</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested At</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {sorted.map((r) => (
                        <tr key={r._id} className="hover:bg-gray-50 transition">
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                {r.employee?.firstName} {r.employee?.lastName}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                {r.validityMonths} {r.validityMonths === 1 ? 'month' : 'months'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                                {getStatusBadge(r.status)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {new Date(r.createdAt).toLocaleString()}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RenewalRequestList;