import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BadgeInfo, Send, Users, Calendar } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequests, setSelectedRequests] = useState([]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [empRes, schRes] = await Promise.all([
                api.get('/nominations/status'),
                api.get('/schedules')
            ]);
            setEmployees(empRes.data.data);
            setSchedules(schRes.data.data);
        } catch (err) {}
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, []);

    const toggleSelection = (employeeId, scheduleId) => {
        setSelectedRequests(prev => {
            const exists = prev.find(item => item.employeeId === employeeId && item.scheduleId === scheduleId);
            if (exists) return prev.filter(item => !(item.employeeId === employeeId && item.scheduleId === scheduleId));
            return [...prev, { employeeId, scheduleId }];
        });
    };

    const handleBulkRequest = async () => {
        if (selectedRequests.length === 0) return;
        const groupedRequests = selectedRequests.reduce((acc, curr) => {
            if (!acc[curr.scheduleId]) acc[curr.scheduleId] = [];
            acc[curr.scheduleId].push(curr.employeeId);
            return acc;
        }, {});

        const loadingToast = toast.loading(`Sending ${selectedRequests.length} requests...`);
        try {
            const promises = Object.keys(groupedRequests).map(scheduleId =>
                api.put('/cards/request', { scheduleId, employeeIds: groupedRequests[scheduleId] })
            );
            await Promise.all(promises);
            toast.success('Requests sent to Security!', { id: loadingToast });
            setSelectedRequests([]);
            fetchData();
        } catch (err) { toast.dismiss(loadingToast); }
    };

    // Group employees by Schedule
    const groupedBySchedule = employees.reduce((acc, emp) => {
        emp.trainingHistory.forEach(th => {
            if (!acc[th.scheduleId]) acc[th.scheduleId] = [];
            acc[th.scheduleId].push({ ...emp, historyRef: th });
        });
        return acc;
    }, {});

    const getStatusBadge = (status) => {
        const styles = {
            'Nominated': 'bg-amber-100 text-amber-700', 'Approved': 'bg-blue-100 text-blue-700',
            'Card Requested': 'bg-purple-100 text-purple-700', 'Card Issued': 'bg-emerald-100 text-emerald-700',
            'Rejected by Security': 'bg-red-100 text-red-700', 'Correction Submitted': 'bg-orange-100 text-orange-700'
        };
        return <span className={`px-2 py-1 rounded text-[10px] font-bold ${styles[status] || 'bg-slate-100 text-slate-600'}`}>{status}</span>;
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto pb-24 relative">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Department Employees</h1>
                <p className="text-slate-500 mt-1">Grouped by Schedule. Select eligible employees and request cards in bulk.</p>
            </div>

            {loading ? (
                <div className="text-center p-10 text-slate-500 font-medium bg-white rounded-3xl border border-slate-200">Loading employees...</div>
            ) : Object.keys(groupedBySchedule).length === 0 ? (
                <div className="text-center p-10 text-slate-500 font-medium bg-white rounded-3xl border border-slate-200"><Users className="mx-auto mb-2 opacity-30" size={32}/>No employees found.</div>
            ) : (
                Object.entries(groupedBySchedule).map(([scheduleId, emps]) => {
                    const sch = schedules.find(s => s._id === scheduleId);
                    const eligibleEmps = emps.filter(e => e.historyRef.status === 'Approved' && e.historyRef.attendance === 'Present' && (e.historyRef.passed === true || e.historyRef.passed === null));

                    return (
                        <div key={scheduleId} className="mb-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-4 border-b border-slate-100 gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600"><Calendar size={24}/></div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{sch?.trainingName || 'Unknown Schedule'}</h3>
                                        <p className="text-xs text-slate-500 font-semibold">{sch ? new Date(sch.dateTime).toLocaleDateString() : ''} • {sch?.type}</p>
                                    </div>
                                </div>
                                {eligibleEmps.length > 0 && (
                                    <button
                                        onClick={() => {
                                            const newSelections = eligibleEmps.map(e => ({ employeeId: e._id, scheduleId }));
                                            // Add only those not already selected
                                            setSelectedRequests(prev => {
                                                const unique = newSelections.filter(newSel => !prev.some(p => p.employeeId === newSel.employeeId && p.scheduleId === newSel.scheduleId));
                                                return [...prev, ...unique];
                                            });
                                        }}
                                        className="text-sm font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-xl transition-colors"
                                    >
                                        Select All Eligible ({eligibleEmps.length})
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {emps.map((emp) => {
                                    const isEligible = eligibleEmps.some(e => e._id === emp._id);
                                    const isSelected = selectedRequests.some(req => req.employeeId === emp._id && req.scheduleId === scheduleId);

                                    return (
                                        <div key={emp._id} className={`p-4 rounded-2xl border transition-colors ${isSelected ? 'bg-indigo-50/50 border-indigo-200' : 'bg-slate-50 border-slate-100'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    {isEligible && (
                                                        <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600 cursor-pointer"
                                                               checked={isSelected} onChange={() => toggleSelection(emp._id, scheduleId)} />
                                                    )}
                                                    <h4 className="font-bold text-slate-800 text-sm">{emp.fullName}</h4>
                                                </div>
                                                {getStatusBadge(emp.historyRef.status)}
                                            </div>
                                            <p className="text-xs text-slate-500 ml={isEligible ? 6 : 0}">{emp.designation}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })
            )}

            <AnimatePresence>
                {selectedRequests.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }} className="fixed bottom-8 left-1/2 -translate-x-1/2 ml-10 z-50 bg-slate-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6 border border-slate-700">
                        <div>
                            <p className="font-bold">{selectedRequests.length} Selected</p>
                        </div>
                        <button onClick={handleBulkRequest} className="bg-indigo-500 hover:bg-indigo-400 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/30">
                            <Send size={18} /> Request Cards
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Employees;