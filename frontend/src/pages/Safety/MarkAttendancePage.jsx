import { useState, useEffect } from 'react';
import * as safetyService from '../../services/safetyService';
import { FaSync, FaUserCheck, FaCheckSquare, FaTimesCircle } from 'react-icons/fa';

const MarkAttendancePage = () => {
    const [nominations, setNominations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    // State to track selected row checkboxes
    const [selectedIds, setSelectedIds] = useState([]);

    const fetchNominations = async () => {
        setLoading(true);
        try {
            const data = await safetyService.getAllNominations();
            // Show approved nominations that do not have attendance marked yet
            const pending = data.filter(n => n.status === 'approved' && !n.attendanceStatus);
            setNominations(pending);
            setSelectedIds([]); // Clear selection hooks on refresh
        } catch (err) {
            console.error(err);
            setError('Failed to fetch attendance data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNominations();
    }, []);

    // Grouping Logic
    const groupBySchedule = () => {
        const groups = {};
        nominations.forEach(n => {
            const title = n.schedule?.title || 'Unassigned';
            if (!groups[title]) groups[title] = [];
            groups[title].push(n);
        });
        return groups;
    };

    const scheduleGroups = groupBySchedule();
    const scheduleTitles = Object.keys(scheduleGroups);
    const displayedNominations = activeTab === 'all'
        ? nominations
        : scheduleGroups[activeTab] || [];

    // Checkbox Actions
    const handleSelectRow = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const handleSelectAll = () => {
        if (selectedIds.length === displayedNominations.length) {
            setSelectedIds([]); // Clear selections
        } else {
            setSelectedIds(displayedNominations.map(n => n._id)); // Select current group views
        }
    };

    // Bulk action click runner
    const handleBulkAttendanceSubmit = async (status) => {
        if (selectedIds.length === 0) return;
        setSubmitLoading(true);
        setError('');
        try {
            await safetyService.markAttendance('bulk', {
                nominationIds: selectedIds,
                attendanceStatus: status
            });
            fetchNominations();
        } catch (err) {
            setError(err.response?.data?.message || `Failed to mark records as ${status}`);
        } finally {
            setSubmitLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                {/* Upper Functional Header banner */}
                <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center flex-wrap gap-4 bg-gray-50/50">
                    <div className="flex items-center">
                        <div className="p-2.5 bg-blue-100 rounded-lg text-blue-600 mr-3">
                            <FaUserCheck className="text-xl" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Mark Attendance</h2>
                            <p className="text-xs text-gray-500 mt-0.5">Approve or flag presence logs for department authorized cohorts.</p>
                        </div>
                    </div>
                    <button
                        onClick={fetchNominations}
                        className="inline-flex items-center text-sm font-medium bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg border border-gray-300 shadow-sm transition"
                    >
                        <FaSync className="mr-2 text-gray-400" /> Refresh List
                    </button>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="mb-4 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-700 text-sm rounded-r-lg">
                            {error}
                        </div>
                    )}

                    {nominations.length === 0 ? (
                        <div className="text-gray-500 text-center py-12 border border-dashed border-gray-200 rounded-xl">
                            <p className="text-lg font-medium text-gray-700">All caught up!</p>
                            <p className="text-sm mt-1">No pending attendance logs require completion.</p>
                        </div>
                    ) : (
                        <>
                            {/* Horizontal Tabs Row */}
                            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-3">
                                <button
                                    onClick={() => { setActiveTab('all'); setSelectedIds([]); }}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                                        activeTab === 'all'
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    All Active ({nominations.length})
                                </button>
                                {scheduleTitles.map(title => (
                                    <button
                                        key={title}
                                        onClick={() => { setActiveTab(title); setSelectedIds([]); }}
                                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                                            activeTab === title
                                                ? 'bg-blue-600 text-white shadow-sm'
                                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        {title} ({scheduleGroups[title].length})
                                    </button>
                                ))}
                            </div>

                            {/* Sticky Bulk Action Command Bar */}
                            <div className={`p-4 mb-4 rounded-xl border flex items-center justify-between flex-wrap gap-3 transition-all ${
                                selectedIds.length > 0
                                    ? 'bg-blue-50/70 border-blue-200 opacity-100'
                                    : 'bg-gray-50 border-gray-200 opacity-60'
                            }`}>
                                <div className="text-sm text-gray-700 font-medium">
                                    Selected: <span className="text-blue-700 font-bold text-base px-1">{selectedIds.length}</span> / {displayedNominations.length} records
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleBulkAttendanceSubmit('present')}
                                        disabled={selectedIds.length === 0 || submitLoading}
                                        className="inline-flex items-center bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-sm"
                                    >
                                        <FaCheckSquare className="mr-2" /> Mark Selected Present
                                    </button>
                                    <button
                                        onClick={() => handleBulkAttendanceSubmit('absent')}
                                        disabled={selectedIds.length === 0 || submitLoading}
                                        className="inline-flex items-center bg-rose-600 hover:bg-rose-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors shadow-sm"
                                    >
                                        <FaTimesCircle className="mr-2" /> Mark Selected Absent
                                    </button>
                                </div>
                            </div>

                            {/* Data Layout Grid */}
                            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50/80">
                                        <tr>
                                            <th className="w-12 px-6 py-4 text-left">
                                                <input
                                                    type="checkbox"
                                                    checked={displayedNominations.length > 0 && selectedIds.length === displayedNominations.length}
                                                    onChange={handleSelectAll}
                                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                                                />
                                            </th>
                                            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                                            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Schedule Title</th>
                                            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                                            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action Status</th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {displayedNominations.map((nom) => (
                                            <tr
                                                key={nom._id}
                                                onClick={() => handleSelectRow(nom._id)}
                                                className={`hover:bg-gray-50/60 transition cursor-pointer ${
                                                    selectedIds.includes(nom._id) ? 'bg-blue-50/20' : ''
                                                }`}
                                            >
                                                {/* Row Checkbox Input Column */}
                                                <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.includes(nom._id)}
                                                        onChange={() => handleSelectRow(nom._id)}
                                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                                                    />
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                                    {nom.employee?.firstName} {nom.employee?.lastName}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                                                    {nom.schedule?.title || '—'}
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm">
                                                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-md ${
                                                            nom.trainingType === 'PIC' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                                                        }`}>
                                                            {nom.trainingType}
                                                        </span>
                                                </td>
                                                <td className="px-4 py-4 whitespace-nowrap text-xs font-medium text-gray-400 italic">
                                                    {selectedIds.includes(nom._id) ? (
                                                        <span className="text-blue-600 font-semibold not-italic">Selected for change</span>
                                                    ) : (
                                                        <span>Ready to mark</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MarkAttendancePage;