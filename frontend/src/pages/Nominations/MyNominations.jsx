import { useState, useEffect } from 'react';
import * as nominationService from '../../services/nominationService';

const MyNominations = () => {
    const [nominations, setNominations] = useState([]);
    const [loading, setLoading] = useState(true);
    // Track which schedule tab is currently selected ('all' is default)
    const [activeTab, setActiveTab] = useState('all');

    useEffect(() => {
        setLoading(true);
        nominationService.getMyNominations()
            .then((data) => {
                setNominations(data || []);
            })
            .catch((err) => {
                console.error("Error fetching data:", err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const statusColors = {
        nominated: 'bg-blue-50 text-blue-700 border-blue-200',
        approved: 'bg-green-50 text-green-700 border-green-200',
        attended: 'bg-purple-50 text-purple-700 border-purple-200',
        absent: 'bg-red-50 text-red-700 border-red-200',
        ready_for_card: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        card_issued: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        correction_requested: 'bg-orange-50 text-orange-700 border-orange-200',
    };

    const trainingBadgeColors = {
        COA: 'bg-blue-100 text-blue-800',
        PIC: 'bg-emerald-100 text-emerald-800',
        DEFAULT: 'bg-purple-100 text-purple-800'
    };

    // Dynamically group nominations by Schedule Title
    const groupedNominations = nominations.reduce((acc, item) => {
        const scheduleTitle = item.schedule?.title || 'Unscheduled';
        if (!acc[scheduleTitle]) acc[scheduleTitle] = [];
        acc[scheduleTitle].push(item);
        return acc;
    }, {});

    // Get list of unique schedules for tab generation
    const scheduleTitles = Object.keys(groupedNominations);

    // Determine which dataset to render inside the table
    const displayedNominations = activeTab === 'all'
        ? nominations
        : (groupedNominations[activeTab] || []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">My Nominations</h2>
                <p className="text-sm text-gray-500 mt-1">Track status and attendance history grouped by specific training schedules.</p>
            </div>

            {nominations.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-gray-500 shadow-sm">
                    <svg className="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span className="font-medium block text-gray-700">No Nominations Found</span>
                    You haven't made any nominations yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Horizontal Schedule Filter Tabs */}
                    <div className="border-b border-gray-200 bg-gray-50/50 p-2 rounded-xl flex flex-wrap gap-2 overflow-x-auto">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                                activeTab === 'all'
                                    ? 'bg-white text-blue-600 shadow-sm border border-gray-200/60'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
                            }`}
                        >
                            All Schedules
                            <span className="ml-2 bg-gray-200 text-gray-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                                {nominations.length}
                            </span>
                        </button>

                        {scheduleTitles.map((title) => (
                            <button
                                key={title}
                                onClick={() => setActiveTab(title)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                                    activeTab === title
                                        ? 'bg-white text-blue-600 shadow-sm border border-gray-200/60'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
                                }`}
                            >
                                {title}
                                <span className="ml-2 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full font-semibold">
                                    {groupedNominations[title].length}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Table View */}
                    <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50/70">
                                <tr>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Training Type</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Schedule</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Attendance</th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {displayedNominations.map((n) => (
                                    <tr key={n._id} className="hover:bg-gray-50/60 transition-colors">
                                        {/* Employee Name */}
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {n.employee?.firstName} {n.employee?.lastName}
                                        </td>

                                        {/* Training Type Badge */}
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide ${
                                                    trainingBadgeColors[n.trainingType] || trainingBadgeColors.DEFAULT
                                                }`}>
                                                    {n.trainingType}
                                                </span>
                                        </td>

                                        {/* Schedule Info */}
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                                            {n.schedule?.title || <span className="text-gray-400 italic font-normal">No Title</span>}
                                        </td>

                                        {/* Status Badge */}
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                                                    statusColors[n.status] || 'bg-gray-50 text-gray-700 border-gray-200'
                                                }`}>
                                                    {n.status ? n.status.replace(/_/g, ' ') : 'unknown'}
                                                </span>
                                        </td>

                                        {/* Attendance Indicator */}
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            {n.attendanceStatus === 'present' ? (
                                                <span className="text-emerald-600 flex items-center gap-1.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                        Present
                                                    </span>
                                            ) : n.attendanceStatus === 'absent' ? (
                                                <span className="text-rose-600 flex items-center gap-1.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                                        Absent
                                                    </span>
                                            ) : (
                                                <span className="text-gray-400 italic font-normal">Not marked</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyNominations;