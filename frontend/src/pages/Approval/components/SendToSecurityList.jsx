import { useState } from 'react';

const SendToSecurityList = ({ nominations, onSend }) => {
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

    const handleSend = () => {
        if (selected.length === 0) return alert('Select at least one nomination');
        onSend(selected);
        setSelected([]);
    };

    if (!nominations.length) return <p className="text-gray-500">No approved nominations to send.</p>;

    return (
        <div className="bg-white shadow overflow-hidden rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        <input type="checkbox" onChange={selectAll} />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nominator</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {nominations.map((n) => (
                    <tr key={n._id}>
                        <td className="px-6 py-4">
                            <input
                                type="checkbox"
                                checked={selected.includes(n._id)}
                                onChange={() => toggleSelect(n._id)}
                            />
                        </td>
                        <td className="px-6 py-4">{n.employee?.firstName} {n.employee?.lastName}</td>
                        <td className="px-6 py-4">{n.schedule?.title}</td>
                        <td className="px-6 py-4">{n.nominatedBy?.name}</td>
                        <td className="px-6 py-4">{n.attendanceStatus || 'Not marked'}</td>
                    </tr>
                ))}
                </tbody>
            </table>
            <div className="p-4">
                <button onClick={handleSend} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    Send to Security
                </button>
            </div>
        </div>
    );
};

export default SendToSecurityList;