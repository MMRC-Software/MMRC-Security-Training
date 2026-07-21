import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CheckCircle, XCircle, FileText, Send, Users } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const IssueCards = () => {
    const [schedules, setSchedules] = useState([]);
    const [selectedSchedule, setSelectedSchedule] = useState('');
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);

    // Selection state
    const [selectedIds, setSelectedIds] = useState([]);

    // Rejection inline state (still used for individual reject)
    const [rejectingId, setRejectingId] = useState(null);
    const [comment, setComment] = useState('');

    // Bulk rejection modal
    const [showBulkRejectModal, setShowBulkRejectModal] = useState(false);
    const [bulkComment, setBulkComment] = useState('');

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const res = await api.get('/schedules');
                setSchedules(res.data.data);
            } catch (err) {}
        };
        fetchSchedules();
    }, []);

    useEffect(() => {
        const fetchRequests = async () => {
            if (!selectedSchedule) {
                setRequests([]);
                setSelectedIds([]);
                return;
            }
            setLoading(true);
            try {
                const res = await api.get(`/security/requests?scheduleId=${selectedSchedule}`);
                const freshRequests = res.data.data.filter(emp =>
                    emp.trainingHistory.some(th => th.scheduleId === selectedSchedule && th.status === 'Card Requested')
                );
                setRequests(freshRequests);
                setSelectedIds([]); // reset selection on new schedule load
            } catch (err) {}
            setLoading(false);
        };
        fetchRequests();
    }, [selectedSchedule]);

    // Toggle individual selection
    const toggleSelect = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    // Toggle select all
    const toggleSelectAll = () => {
        if (selectedIds.length === requests.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(requests.map(r => r._id));
        }
    };

    // Individual audit (same as before)
    const handleAudit = async (employeeId, status) => {
        if (status === 'Rejected by Security' && !comment.trim()) {
            return toast.error('Please provide a reason for rejection.');
        }

        const loadingToast = toast.loading(status === 'Card Issued' ? 'Issuing Card...' : 'Sending feedback...');
        try {
            await api.put('/security/audit', {
                employeeId,
                scheduleId: selectedSchedule,
                status,
                comment: status === 'Rejected by Security' ? comment : null
            });
            toast.success(status === 'Card Issued' ? 'Card Issued Successfully!' : 'Returned for correction', { id: loadingToast });

            // Remove from list and reset states
            setRequests(requests.filter(req => req._id !== employeeId));
            setRejectingId(null);
            setComment('');
            setSelectedIds(prev => prev.filter(id => id !== employeeId));
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    // Bulk Issue
    const handleBulkIssue = async () => {
        if (selectedIds.length === 0) return toast.error('Select at least one employee');
        const loadingToast = toast.loading(`Issuing cards for ${selectedIds.length} employee(s)...`);
        try {
            await api.post('/security/bulk-audit', {
                employeeIds: selectedIds,
                scheduleId: selectedSchedule,
                status: 'Card Issued'
            });
            toast.success(`Cards issued for ${selectedIds.length} employee(s)!`, { id: loadingToast });
            // Remove issued employees from list
            setRequests(requests.filter(emp => !selectedIds.includes(emp._id)));
            setSelectedIds([]);
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error(err.response?.data?.message || 'Bulk issuance failed');
        }
    };

    // Bulk Reject (opens modal)
    const handleBulkReject = () => {
        if (selectedIds.length === 0) return toast.error('Select at least one employee');
        setBulkComment('');
        setShowBulkRejectModal(true);
    };

    const confirmBulkReject = async () => {
        if (!bulkComment.trim()) return toast.error('Please provide a reason for rejection.');
        const loadingToast = toast.loading(`Rejecting ${selectedIds.length} employee(s)...`);
        try {
            await api.post('/security/bulk-audit', {
                employeeIds: selectedIds,
                scheduleId: selectedSchedule,
                status: 'Rejected by Security',
                comment: bulkComment
            });
            toast.success(`Rejected ${selectedIds.length} employee(s)`, { id: loadingToast });
            setRequests(requests.filter(emp => !selectedIds.includes(emp._id)));
            setSelectedIds([]);
            setShowBulkRejectModal(false);
            setBulkComment('');
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error(err.response?.data?.message || 'Bulk rejection failed');
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Issue ID Cards</h1>
                <p className="text-slate-500 mt-1">Verify employee documents and issue final access cards.</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8 max-w-xl">
                <label className="block text-sm font-bold text-slate-700 mb-2">Select Schedule</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none appearance-none font-semibold text-slate-700"
                        value={selectedSchedule} onChange={(e) => setSelectedSchedule(e.target.value)}
                    >
                        <option value="">-- Choose a Schedule --</option>
                        {schedules.map(sch => (
                            <option key={sch._id} value={sch._id}>
                                {sch.trainingName} - {new Date(sch.dateTime).toLocaleDateString()}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {selectedSchedule && (
                <>
                    {/* Bulk Actions Bar */}
                    {requests.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-6">
                            <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                                        checked={requests.length > 0 && selectedIds.length === requests.length}
                                        onChange={toggleSelectAll}
                                    />
                                    Select All
                                </label>
                                <span className="text-sm text-slate-500">
                                    {selectedIds.length} of {requests.length} selected
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={handleBulkIssue}
                                    disabled={selectedIds.length === 0}
                                    className="flex items-center gap-1 bg-emerald-600 text-white px-4 py-2 rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all font-bold text-sm shadow-sm"
                                >
                                    <CheckCircle size={16} /> Issue Selected
                                </button>
                                <button
                                    onClick={handleBulkReject}
                                    disabled={selectedIds.length === 0}
                                    className="flex items-center gap-1 bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700 disabled:opacity-50 transition-all font-bold text-sm shadow-sm"
                                >
                                    <XCircle size={16} /> Reject Selected
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            <div className="col-span-full text-center p-10 bg-white rounded-3xl border border-slate-200 text-slate-500">Loading requests...</div>
                        ) : requests.length === 0 ? (
                            <div className="col-span-full text-center p-10 bg-white rounded-3xl border border-slate-200 text-slate-500 font-medium">
                                No pending card requests for this schedule.
                            </div>
                        ) : (
                            requests.map((emp, i) => (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                                    key={emp._id}
                                    className={`bg-white rounded-3xl border shadow-sm overflow-hidden flex flex-col transition-all ${
                                        selectedIds.includes(emp._id) ? 'border-indigo-400 ring-2 ring-indigo-200' : 'border-slate-200'
                                    }`}
                                >
                                    <div className="p-6 border-b border-slate-100 flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                                                    checked={selectedIds.includes(emp._id)}
                                                    onChange={() => toggleSelect(emp._id)}
                                                />
                                                <h2 className="text-xl font-bold text-slate-800">{emp.fullName}</h2>
                                            </div>
                                            <span className="bg-purple-100 text-purple-700 px-2.5 py-1 rounded-lg text-xs font-bold uppercase">New Request</span>
                                        </div>
                                        <p className="text-sm font-semibold text-slate-500 mb-4">{emp.designation} • {emp.department}</p>

                                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                            <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><FileText size={14}/> Documents</h4>
                                            <div className="space-y-1.5">
                                                {emp.documents?.length > 0 ? emp.documents.map((doc, idx) => (
                                                    <a key={idx} href={doc.fileUrl} target="_blank" rel="noreferrer" className="block text-sm text-indigo-600 font-semibold hover:underline truncate">
                                                        📄 {doc.name}
                                                    </a>
                                                )) : <p className="text-xs text-slate-400 italic">No documents uploaded.</p>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-slate-50">
                                        <AnimatePresence mode="wait">
                                            {rejectingId === emp._id ? (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                                                    className="space-y-3"
                                                >
                                                    <textarea
                                                        autoFocus
                                                        placeholder="Reason for rejection..."
                                                        className="w-full text-sm p-3 bg-white border border-red-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
                                                        rows="2"
                                                        value={comment} onChange={e => setComment(e.target.value)}
                                                    />
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleAudit(emp._id, 'Rejected by Security')} className="flex-1 bg-red-600 text-white py-2 rounded-lg text-sm font-bold hover:bg-red-700 flex justify-center items-center gap-1"><Send size={14}/> Submit</button>
                                                        <button onClick={() => {setRejectingId(null); setComment('');}} className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg text-sm font-bold hover:bg-slate-300">Cancel</button>
                                                    </div>
                                                </motion.div>
                                            ) : (
                                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-2">
                                                    <button onClick={() => handleAudit(emp._id, 'Card Issued')} className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-colors flex justify-center items-center gap-2 shadow-lg shadow-emerald-200">
                                                        <CheckCircle size={16}/> Issue Card
                                                    </button>
                                                    <button onClick={() => setRejectingId(emp._id)} className="flex-1 bg-white text-red-600 border border-red-200 py-2.5 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors flex justify-center items-center gap-2">
                                                        <XCircle size={16}/> Reject
                                                    </button>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </>
            )}

            {/* Bulk Reject Modal */}
            <AnimatePresence>
                {showBulkRejectModal && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl border border-slate-200"
                        >
                            <h3 className="text-2xl font-extrabold text-slate-800 mb-2 flex items-center gap-2">
                                <XCircle className="text-red-500" size={28} /> Bulk Rejection
                            </h3>
                            <p className="text-sm text-slate-500 mb-6">
                                Provide a reason for rejecting <strong>{selectedIds.length}</strong> employee(s).
                            </p>
                            <textarea
                                autoFocus
                                placeholder="Reason for rejection (required)"
                                className="w-full border-2 border-slate-200 p-3 rounded-xl mb-6 focus:border-red-500 outline-none resize-none"
                                rows="3"
                                value={bulkComment}
                                onChange={e => setBulkComment(e.target.value)}
                            />
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowBulkRejectModal(false)}
                                    className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmBulkReject}
                                    className="flex-1 bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-200"
                                >
                                    Confirm Rejection
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default IssueCards;