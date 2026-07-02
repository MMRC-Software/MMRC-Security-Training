import { useState } from 'react';

const PendingApprovalList = ({ nominations, onApprove }) => {
    const [selected, setSelected] = useState([]);

    const toggleSelect = (id) => {
        setSelected(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const selectAll = (e) => {
        if (e.target.checked) {
            setSelected(nominations.map(n => n._id));
        } else {
            setSelected([]);
        }
    };

    const handleApprove = () => {
        if (selected.length === 0) {
            alert('Please select at least one nomination to approve.');
            return;
        }
        onApprove(selected);
        setSelected([]);
    };

    if (!nominations.length) {
        return <p className="text-gray-500 text-center py-4">No pending approvals.</p>;
    }

    // Map status to colors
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
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <input
                                type="checkbox"
                                onChange={selectAll}
                                checked={selected.length === nominations.length && nominations.length > 0}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nominator</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {nominations.map((n) => (
                        <tr key={n._id} className="hover:bg-gray-50 transition">
                            <td className="px-4 py-3 whitespace-nowrap">
                                <input
                                    type="checkbox"
                                    checked={selected.includes(n._id)}
                                    onChange={() => toggleSelect(n._id)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                            </td>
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
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-end">
                <button
                    onClick={handleApprove}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition"
                >
                    <span className="mr-2">✓</span> Approve Selected ({selected.length})
                </button>
            </div>
        </div>
    );
};

export default PendingApprovalList;