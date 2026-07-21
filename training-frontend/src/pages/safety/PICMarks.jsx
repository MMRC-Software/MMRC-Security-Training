import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Target, Save, CheckCircle2, XCircle } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const PICMarks = () => {
    const [schedules, setSchedules] = useState([]);
    const [selectedSchedule, setSelectedSchedule] = useState('');
    const [passingPercentage, setPassingPercentage] = useState(40);
    const [employees, setEmployees] = useState([]);
    const [scores, setScores] = useState({}); // { employeeId: marks }
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const res = await api.get('/schedules');
                // Safety only deals with PIC trainings
                const picSchedules = res.data.data.filter(sch => sch.type === 'PIC');
                setSchedules(picSchedules);
            } catch (err) {}
        };
        fetchSchedules();
    }, []);

    useEffect(() => {
        const fetchEmployees = async () => {
            if (!selectedSchedule) {
                setEmployees([]);
                return;
            }
            setLoading(true);
            try {
                // Fetch only employees who were marked 'Present'
                const res = await api.get(`/training/employees?scheduleId=${selectedSchedule}&attendance=Present`);
                setEmployees(res.data.data);

                // Pre-fill existing marks if they were already graded
                const initialScores = {};
                res.data.data.forEach(emp => {
                    const hist = emp.trainingHistory.find(th => th.scheduleId === selectedSchedule);
                    if (hist && hist.marks !== null) {
                        initialScores[emp._id] = hist.marks;
                    }
                });
                setScores(initialScores);
            } catch (err) {}
            setLoading(false);
        };
        fetchEmployees();
    }, [selectedSchedule]);

    const handleScoreChange = (employeeId, value) => {
        const numValue = value === '' ? '' : Number(value);
        setScores(prev => ({ ...prev, [employeeId]: numValue }));
    };

    const handleSubmitScores = async () => {
        const scoreRecords = Object.entries(scores)
            .filter(([_, marks]) => marks !== '' && marks !== null)
            .map(([employeeId, marks]) => ({ employeeId, marks: Number(marks) }));

        if (scoreRecords.length === 0) return toast.error('No scores entered.');

        const loadingToast = toast.loading('Saving PIC scores...');
        try {
            await api.put('/training/scores', {
                scheduleId: selectedSchedule,
                passingPercentage: Number(passingPercentage),
                scores: scoreRecords
            });
            toast.success('Scores and Pass/Fail status saved!', { id: loadingToast });
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    const getScoreStatus = (marks) => {
        if (marks === '' || marks === undefined || marks === null) return null;
        return marks >= passingPercentage ? 'pass' : 'fail';
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Evaluate PIC Training</h1>
                <p className="text-slate-500 mt-1">Assign marks to attendees of PIC trainings and determine pass/fail status.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Schedule Selector */}
                <div className="md:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Select PIC Schedule</label>
                    <div className="relative">
                        <Award className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <select
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none appearance-none font-semibold text-slate-700"
                            value={selectedSchedule} onChange={(e) => setSelectedSchedule(e.target.value)}
                        >
                            <option value="">-- Choose a PIC Schedule --</option>
                            {schedules.map(sch => (
                                <option key={sch._id} value={sch._id}>
                                    {sch.trainingName} - {new Date(sch.dateTime).toLocaleDateString()}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Passing Criteria Setter */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Passing Minimum</label>
                    <div className="relative">
                        <Target className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="number"
                            min="0"
                            className="w-full pl-10 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-bold text-slate-700"
                            value={passingPercentage}
                            onChange={(e) => setPassingPercentage(e.target.value)}
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Marks</span>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {selectedSchedule && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200">
                            <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                <div>
                                    <h3 className="font-bold text-slate-800">Present Trainees ({employees.length})</h3>
                                    <p className="text-xs text-slate-500 mt-0.5">Only employees marked 'Present' by the trainer appear here.</p>
                                </div>
                                <button
                                    onClick={handleSubmitScores}
                                    className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg shadow-slate-200"
                                >
                                    <Save size={18} /> Save All Scores
                                </button>
                            </div>

                            <table className="w-full text-left">
                                <thead className="bg-white border-b border-slate-100">
                                <tr>
                                    <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider">Employee Info</th>
                                    <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Department</th>
                                    <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider text-right w-48">Score</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr><td colSpan="3" className="text-center p-10 text-slate-500">Loading trainees...</td></tr>
                                ) : employees.length === 0 ? (
                                    <tr><td colSpan="3" className="text-center p-10 text-slate-500 font-medium">No attendees found or attendance hasn't been marked yet.</td></tr>
                                ) : (
                                    employees.map((emp, i) => {
                                        const status = getScoreStatus(scores[emp._id]);
                                        return (
                                            <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} key={emp._id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-5">
                                                    <p className="font-bold text-slate-800">{emp.firstName} {emp.lastName}</p>
                                                    <p className="text-xs font-semibold text-slate-500 mt-0.5">{emp.designation}</p>
                                                </td>
                                                <td className="p-5 hidden sm:table-cell">
                                                    <span className="bg-slate-100 px-3 py-1 rounded-lg text-xs font-semibold text-slate-600">{emp.department}</span>
                                                </td>
                                                <td className="p-5 flex justify-end">
                                                    <div className="relative w-32">
                                                        <input
                                                            type="number"
                                                            placeholder="0"
                                                            value={scores[emp._id] !== undefined ? scores[emp._id] : ''}
                                                            onChange={(e) => handleScoreChange(emp._id, e.target.value)}
                                                            className={`w-full pr-10 pl-4 py-2 bg-slate-50 border-2 rounded-xl outline-none font-bold text-right transition-colors ${
                                                                status === 'pass' ? 'border-emerald-200 focus:border-emerald-400 text-emerald-700 bg-emerald-50' :
                                                                    status === 'fail' ? 'border-rose-200 focus:border-rose-400 text-rose-700 bg-rose-50' :
                                                                        'border-slate-200 focus:border-indigo-400 text-slate-700'
                                                            }`}
                                                        />
                                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                            {status === 'pass' && <CheckCircle2 size={18} className="text-emerald-500" />}
                                                            {status === 'fail' && <XCircle size={18} className="text-rose-500" />}
                                                        </div>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        );
                                    })
                                )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default PICMarks;