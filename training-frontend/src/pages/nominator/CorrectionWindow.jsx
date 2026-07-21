import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const CorrectionWindow = () => {
    const [rejected, setRejected] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFeedback = async () => {
        setLoading(true);
        try {
            const res = await api.get('/corrections/feedback');
            setRejected(res.data.data);
        } catch (err) {}
        setLoading(false);
    };

    useEffect(() => { fetchFeedback(); }, []);

    const handleResubmit = async (employeeId, scheduleId) => {
        const loadingToast = toast.loading('Resubmitting to security...');
        try {
            await api.put('/corrections/resubmit', { employeeId, scheduleId });
            toast.success('Submitted for re-verification!', { id: loadingToast });
            fetchFeedback();
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
                    Correction Window
                    {rejected.length > 0 && <span className="bg-red-100 text-red-600 text-base px-3 py-1 rounded-full font-bold">{rejected.length} Issues</span>}
                </h1>
                <p className="text-slate-500 mt-1">Review feedback from Security, fix documents in 'My Nominations', and resubmit here.</p>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center p-10 bg-white rounded-3xl border border-slate-200 text-slate-500 font-medium">Loading security feedback...</div>
                ) : rejected.length === 0 ? (
                    <div className="text-center p-16 bg-white rounded-3xl border border-slate-200 flex flex-col items-center">
                        <div className="bg-emerald-100 p-4 rounded-full mb-4 text-emerald-600"><ShieldAlert size={32} /></div>
                        <h3 className="text-xl font-bold text-slate-800">All Clear!</h3>
                        <p className="text-slate-500 mt-1">You have no rejected cards pending correction.</p>
                    </div>
                ) : (
                    rejected.map((emp, i) => {
                        // Find the rejected history entry
                        const rejectedHistory = emp.trainingHistory.find(th => th.status === 'Rejected by Security');

                        return (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                                key={emp._id}
                                className="bg-white p-6 rounded-3xl border-l-4 border-l-red-500 border-y border-r border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start md:items-center"
                            >
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-slate-800 mb-1">{emp.fullName}</h3>
                                    <div className="bg-red-50 border border-red-100 rounded-xl p-4 mt-3">
                                        <p className="text-xs font-bold text-red-800 uppercase tracking-wider mb-1 flex items-center gap-1">
                                            <ShieldAlert size={14}/> Security Feedback
                                        </p>
                                        <p className="text-red-600 font-medium">{rejectedHistory?.securityFeedback || "No specific feedback provided. Please check documents."}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleResubmit(emp._id, rejectedHistory.scheduleId)}
                                    className="w-full md:w-auto bg-slate-900 text-white hover:bg-slate-800 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-200"
                                >
                                    <RefreshCw size={18} /> Mark as Corrected & Resubmit
                                </button>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </motion.div>
    );
};

export default CorrectionWindow;