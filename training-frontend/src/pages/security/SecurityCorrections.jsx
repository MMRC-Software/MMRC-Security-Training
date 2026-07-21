import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, CheckCircle, XCircle, FileText, Send, RefreshCw } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const SecurityCorrections = () => {
    const [schedules, setSchedules] = useState([]);
    const [selectedSchedule, setSelectedSchedule] = useState('');
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);

    const [rejectingId, setRejectingId] = useState(null);
    const [comment, setComment] = useState('');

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
                return;
            }
            setLoading(true);
            try {
                const res = await api.get(`/security/requests?scheduleId=${selectedSchedule}`);
                // Filter only RESUBMITTED requests
                const resubmitted = res.data.data.filter(emp =>
                    emp.trainingHistory.some(th => th.scheduleId === selectedSchedule && th.status === 'Correction Submitted')
                );
                setRequests(resubmitted);
            } catch (err) {}
            setLoading(false);
        };
        fetchRequests();
    }, [selectedSchedule]);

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

            setRequests(requests.filter(req => req._id !== employeeId));
            setRejectingId(null);
            setComment('');
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Review Corrections</h1>
                <p className="text-slate-500 mt-1">Verify updated documents sent back by Nominators.</p>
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        <div className="col-span-full text-center p-10 bg-white rounded-3xl border border-slate-200 text-slate-500">Loading corrections...</div>
                    ) : requests.length === 0 ? (
                        <div className="col-span-full text-center p-10 bg-white rounded-3xl border border-slate-200 flex flex-col items-center">
                            <div className="bg-emerald-100 p-4 rounded-full mb-4 text-emerald-600"><CheckCircle size={32} /></div>
                            <h3 className="text-xl font-bold text-slate-800">All Caught Up!</h3>
                            <p className="text-slate-500 mt-1">No resubmitted documents pending verification.</p>
                        </div>
                    ) : (
                        requests.map((emp, i) => (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                                key={emp._id}
                                className="bg-white rounded-3xl border border-orange-200 shadow-md overflow-hidden flex flex-col"
                            >
                                <div className="p-6 border-b border-orange-100 flex-1 bg-orange-50/30">
                                    <div className="flex justify-between items-start mb-2">
                                        <h2 className="text-xl font-bold text-slate-800">{emp.fullName}</h2>
                                        <span className="bg-orange-100 text-orange-700 px-2.5 py-1 rounded-lg text-xs font-bold uppercase flex items-center gap-1">
                                            <RefreshCw size={12}/> Resubmitted
                                        </span>
                                    </div>
                                    <p className="text-sm font-semibold text-slate-500 mb-4">{emp.designation} • {emp.department}</p>

                                    <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1"><FileText size={14}/> Updated Documents</h4>
                                        <div className="space-y-1.5">
                                            {emp.documents?.length > 0 ? emp.documents.map((doc, idx) => (
                                                <a key={idx} href={doc.fileUrl} target="_blank" rel="noreferrer" className="block text-sm text-indigo-600 font-semibold hover:underline truncate">
                                                    📄 {doc.name}
                                                </a>
                                            )) : <p className="text-xs text-slate-400 italic">No documents found.</p>}
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 bg-white border-t border-slate-100">
                                    <AnimatePresence mode="wait">
                                        {rejectingId === emp._id ? (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-3">
                                                <textarea
                                                    autoFocus placeholder="Reason for rejection..."
                                                    className="w-full text-sm p-3 bg-white border border-red-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
                                                    rows="2" value={comment} onChange={e => setComment(e.target.value)}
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
                                                    <XCircle size={16}/> Reject Again
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            )}
        </motion.div>
    );
};

export default SecurityCorrections;