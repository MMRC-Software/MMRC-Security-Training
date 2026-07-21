import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Users, CalendarClock, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Approvals = () => {
    const [schedules, setSchedules] = useState([]);
    const [groupedNominations, setGroupedNominations] = useState({});
    const [loading, setLoading] = useState(true);

    // Per‑schedule selected employee IDs
    const [selectedBySchedule, setSelectedBySchedule] = useState({});

    // Expanded/collapsed state for schedule cards
    const [expandedSchedules, setExpandedSchedules] = useState({});

    // Modal state
    const [showValidityModal, setShowValidityModal] = useState(false);
    const [validityMonths, setValidityMonths] = useState('');
    const [activeSchedule, setActiveSchedule] = useState(null); // { _id, type, trainingName }

    const fetchData = async () => {
        setLoading(true);
        try {
            const [nomRes, schRes] = await Promise.all([
                api.get('/nominations/status'),
                api.get('/schedules')
            ]);
            const allSchedules = schRes.data.data;
            setSchedules(allSchedules);

            // Flatten nominations: only those with status 'Nominated'
            const pendingNominations = nomRes.data.data.flatMap(emp =>
                emp.trainingHistory
                    .filter(th => th.status === 'Nominated')
                    .map(th => ({ ...emp, scheduleId: th.scheduleId }))
            );

            // Group by scheduleId
            const grouped = pendingNominations.reduce((acc, nom) => {
                const key = nom.scheduleId;
                if (!acc[key]) acc[key] = [];
                acc[key].push(nom);
                return acc;
            }, {});

            setGroupedNominations(grouped);

            // Initialize selection and expansion states for each schedule
            const initialSelected = {};
            const initialExpanded = {};
            Object.keys(grouped).forEach(scheduleId => {
                initialSelected[scheduleId] = [];
                // Expand all by default (optional)
                initialExpanded[scheduleId] = true;
            });
            setSelectedBySchedule(initialSelected);
            setExpandedSchedules(initialExpanded);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Toggle selection of an employee within a schedule
    const toggleSelect = (scheduleId, employeeId) => {
        setSelectedBySchedule(prev => {
            const current = prev[scheduleId] || [];
            const updated = current.includes(employeeId)
                ? current.filter(id => id !== employeeId)
                : [...current, employeeId];
            return { ...prev, [scheduleId]: updated };
        });
    };

    // Select/deselect all employees in a schedule
    const toggleSelectAll = (scheduleId) => {
        const nominees = groupedNominations[scheduleId] || [];
        const allIds = nominees.map(n => n._id);
        const current = selectedBySchedule[scheduleId] || [];
        const allSelected = allIds.every(id => current.includes(id));
        setSelectedBySchedule(prev => ({
            ...prev,
            [scheduleId]: allSelected ? [] : allIds
        }));
    };

    // Toggle schedule card expansion
    const toggleExpand = (scheduleId) => {
        setExpandedSchedules(prev => ({
            ...prev,
            [scheduleId]: !prev[scheduleId]
        }));
    };

    // Open validity modal for a schedule
    const handleApproveClick = (scheduleId) => {
        const selected = selectedBySchedule[scheduleId] || [];
        if (selected.length === 0) {
            toast.error('No employees selected for approval');
            return;
        }

        const schedule = schedules.find(s => s._id === scheduleId);
        if (!schedule) {
            toast.error('Schedule details not found');
            return;
        }

        setActiveSchedule({ _id: scheduleId, type: schedule.type, trainingName: schedule.trainingName });
        setValidityMonths('');
        setShowValidityModal(true);
    };

    const confirmApprove = async () => {
        const maxMonths = activeSchedule.type === 'COA' ? 6 : 24;
        const numMonths = Number(validityMonths);

        if (!numMonths || numMonths <= 0 || numMonths > maxMonths) {
            return toast.error(`Max validity for ${activeSchedule.type} is ${maxMonths} months.`);
        }

        const employeeIds = selectedBySchedule[activeSchedule._id] || [];
        if (employeeIds.length === 0) {
            toast.error('No employees selected');
            return;
        }

        const loadingToast = toast.loading('Approving nominations...');
        try {
            await api.put('/nominations/approve', {
                scheduleId: activeSchedule._id,
                employeeIds,
                validityMonths: numMonths
            });
            toast.success('Nominations approved successfully!', { id: loadingToast });
            setShowValidityModal(false);
            // Refresh data
            fetchData();
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error(err.response?.data?.message || 'Approval failed');
        }
    };

    // Get schedule object by id
    const getSchedule = (id) => schedules.find(s => s._id === id);

    // Count total pending nominations
    const totalPending = Object.values(groupedNominations).reduce((acc, arr) => acc + arr.length, 0);

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto pb-10 relative">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Pending Approvals</h1>
                    <p className="text-slate-500 mt-1">
                        {totalPending} nomination{totalPending !== 1 ? 's' : ''} awaiting approval across {Object.keys(groupedNominations).length} schedule{Object.keys(groupedNominations).length !== 1 ? 's' : ''}.
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-12 text-slate-500">Loading nominations...</div>
            ) : totalPending === 0 ? (
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-12 text-center">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                    <p className="text-slate-600 text-lg font-semibold">All caught up!</p>
                    <p className="text-slate-400">There are no pending nominations to approve.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.keys(groupedNominations).map(scheduleId => {
                        const schedule = getSchedule(scheduleId);
                        if (!schedule) return null;

                        const nominees = groupedNominations[scheduleId];
                        const selected = selectedBySchedule[scheduleId] || [];
                        const allSelected = nominees.every(n => selected.includes(n._id));
                        const isExpanded = expandedSchedules[scheduleId] !== false; // default expanded

                        return (
                            <motion.div
                                key={scheduleId}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
                            >
                                {/* Schedule Header */}
                                <div className="bg-slate-50 px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <button
                                            onClick={() => toggleExpand(scheduleId)}
                                            className="text-slate-400 hover:text-slate-600 transition-colors"
                                            aria-label="Toggle expand"
                                        >
                                            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>
                                        <div className="min-w-0">
                                            <h3 className="text-lg font-bold text-slate-800 truncate">{schedule.trainingName}</h3>
                                            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                                                <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded">{schedule.type}</span>
                                                <span>•</span>
                                                <span>{new Date(schedule.dateTime).toLocaleDateString()}</span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1"><Users size={14} /> {schedule.enrolledCount}/{schedule.capacity}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-semibold text-slate-600">{nominees.length} pending</span>
                                        <button
                                            onClick={() => handleApproveClick(scheduleId)}
                                            disabled={selected.length === 0}
                                            className="flex items-center gap-1 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold text-sm shadow-sm"
                                        >
                                            <CheckCircle2 size={16} /> Approve {selected.length > 0 && `(${selected.length})`}
                                        </button>
                                    </div>
                                </div>

                                {/* Schedule Body (Nominees list) */}
                                {isExpanded && (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead className="bg-slate-50/50 border-b border-slate-200">
                                            <tr>
                                                <th className="p-4 w-16 text-center">
                                                    <input
                                                        type="checkbox"
                                                        className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                                                        checked={allSelected}
                                                        onChange={() => toggleSelectAll(scheduleId)}
                                                    />
                                                </th>
                                                <th className="p-4 text-sm font-bold text-slate-600 uppercase">Employee Details</th>
                                                <th className="p-4 text-sm font-bold text-slate-600 uppercase">Designation / Activity</th>
                                            </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                            {nominees.map((nom, idx) => (
                                                <motion.tr
                                                    key={nom._id}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    transition={{ delay: idx * 0.03 }}
                                                    className={`hover:bg-indigo-50/30 transition-colors ${selected.includes(nom._id) ? 'bg-indigo-50/50' : ''}`}
                                                >
                                                    <td className="p-4 text-center">
                                                        <input
                                                            type="checkbox"
                                                            className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                                                            checked={selected.includes(nom._id)}
                                                            onChange={() => toggleSelect(scheduleId, nom._id)}
                                                        />
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="font-bold text-slate-800">{nom.fullName}</p>
                                                        <p className="text-xs font-semibold text-slate-500 mt-0.5">{nom.contractorName}</p>
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="font-semibold text-slate-700">{nom.designation}</p>
                                                        {nom.workActivity && (
                                                            <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded inline-block mt-1">
                                                                    PIC: {nom.workActivity}
                                                                </span>
                                                        )}
                                                    </td>
                                                </motion.tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Validity Assignment Modal */}
            <AnimatePresence>
                {showValidityModal && activeSchedule && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-slate-200"
                        >
                            <div className="flex items-center gap-3 mb-2 text-indigo-600">
                                <CalendarClock size={28} />
                                <h3 className="text-2xl font-extrabold text-slate-800">Set Validity</h3>
                            </div>
                            <p className="text-sm text-slate-500 mb-6 border-b pb-4">
                                Approving <strong className="text-slate-800">{selectedBySchedule[activeSchedule._id]?.length || 0}</strong> nominee(s) for <strong className="text-slate-800">{activeSchedule.trainingName}</strong>.
                                <br />
                                Max validity for <strong className="text-slate-800">{activeSchedule.type}</strong> is{' '}
                                <strong>{activeSchedule.type === 'COA' ? 6 : 24} months</strong>.
                            </p>

                            <label className="block text-sm font-bold text-slate-700 mb-2">Validity (Months)</label>
                            <input
                                type="number"
                                autoFocus
                                max={activeSchedule.type === 'COA' ? 6 : 24}
                                min="1"
                                className="w-full border-2 border-slate-200 p-3 rounded-xl mb-6 focus:border-indigo-500 outline-none text-lg font-bold"
                                value={validityMonths}
                                onChange={e => setValidityMonths(e.target.value)}
                                placeholder="e.g. 12"
                            />

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowValidityModal(false)}
                                    className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmApprove}
                                    className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                                >
                                    Confirm & Approve
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Approvals;