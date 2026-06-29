// MyNominations.jsx
import { useState, useEffect } from 'react';
import * as nominationService from '../../services/nominationService';

const MyNominations = () => {
    const [nominations, setNominations] = useState([]);

    useEffect(() => {
        nominationService.getMyNominations().then(setNominations).catch(() => {});
    }, []);

    const statusColors = {
        nominated: 'bg-blue-100 text-blue-800',
        approved: 'bg-green-100 text-green-800',
        attended: 'bg-purple-100 text-purple-800',
        absent: 'bg-red-100 text-red-800',
        ready_for_card: 'bg-yellow-100 text-yellow-800',
        card_issued: 'bg-indigo-100 text-indigo-800',
        correction_requested: 'bg-orange-100 text-orange-800',
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">My Nominations</h2>
            <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
                {nominations.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">You haven't made any nominations yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Training Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Schedule</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                            </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                            {nominations.map((n) => (
                                <tr key={n._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {n.employee?.firstName} {n.employee?.lastName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          n.trainingType === 'COA' ? 'bg-blue-100 text-blue-800' :
                              n.trainingType === 'PIC' ? 'bg-green-100 text-green-800' :
                                  'bg-purple-100 text-purple-800'
                      }`}>
                        {n.trainingType}
                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{n.schedule?.title}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[n.status] || 'bg-gray-100 text-gray-800'}`}>
                        {n.status.replace(/_/g, ' ')}
                      </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                        {n.attendanceStatus || 'Not marked'}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyNominations;