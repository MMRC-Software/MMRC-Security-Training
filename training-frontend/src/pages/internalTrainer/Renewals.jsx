import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, AlertTriangle } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Renewals = () => {
    const [expiring, setExpiring] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchExpiring = async () => {
        setLoading(true);
        try {
            const res = await api.get('/nominations/expiring'); // Utilizing existing API endpoint
            setExpiring(res.data.data);
        } catch (err) {}
        setLoading(false);
    };

    useEffect(() => { fetchExpiring(); }, []);

    const handleRenew = async (employeeId, trainingType, validUpto, authorityName) => {
        const loadingToast = toast.loading('Submitting renewal...');
        try {
            await api.post('/renewals/initiate', { employeeId, trainingType, validUpto, authorityName });
            toast.success('Renewal sent to Department Head!', { id: loadingToast });
            fetchExpiring(); // Refresh list
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Validity Renewals</h1>
                <p className="text-slate-500 mt-1">Monitor cards expiring within 30 days and initiate renewals.</p>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center p-10 bg-white rounded-3xl border border-slate-200 text-slate-500">Loading expiring records...</div>
                ) : expiring.length === 0 ? (
                    <div className="text-center p-16 bg-white rounded-3xl border border-slate-200 flex flex-col items-center">
                        <div className="bg-emerald-100 p-4 rounded-full mb-4 text-emerald-600"><CalendarClock size={32} /></div>
                        <h3 className="text-xl font-bold text-slate-800">No Expiring Cards</h3>
                        <p className="text-slate-500 mt-1">All employee validities are currently up to date.</p>
                    </div>
                ) : (
                    expiring.map((emp, i) => {
                        const lastVal = emp.validity[emp.validity.length - 1];
                        return (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                                key={emp._id}
                                className="bg-white p-6 rounded-3xl border-l-4 border-l-amber-500 border-y border-r border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start md:items-center"
                            >
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-slate-800 mb-1">{emp.fullName}</h3>
                                    <p className="text-sm font-semibold text-slate-500">COA: {emp.coaNumber} • {emp.designation}</p>
                                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mt-3 inline-block">
                                        <p className="text-xs font-bold text-amber-800 flex items-center gap-1">
                                            <AlertTriangle size={14}/> Expiring On: {new Date(lastVal.validUpto).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleRenew(emp._id, lastVal.trainingType, new Date(Date.now() + 31536000000), 'System')} // Dummy date for example, usually input by trainer
                                    className="w-full md:w-auto bg-slate-900 text-white hover:bg-slate-800 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg"
                                >
                                    <CalendarClock size={18} /> Initiate Renewal
                                </button>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </motion.div>
    );
};

export default Renewals;