import { useState, useEffect } from 'react';
import * as nominationService from '../../services/nominationService';

const MyNominations = () => {
    const [nominations, setNominations] = useState([]);

    useEffect(() => {
        nominationService.getMyNominations().then(setNominations).catch(() => {});
    }, []);

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">My Nominations</h2>
            <div className="bg-white shadow overflow-hidden rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Schedule</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {nominations.map((n) => (
                        <tr key={n._id}>
                            <td className="px-6 py-4">{n.employee?.firstName} {n.employee?.lastName}</td>
                            <td className="px-6 py-4">{n.schedule?.title}</td>
                            <td className="px-6 py-4">{n.status}</td>
                            <td className="px-6 py-4">{n.attendanceStatus || 'Not marked'}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MyNominations;