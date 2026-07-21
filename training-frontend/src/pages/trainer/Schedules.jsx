import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarPlus, Calendar, MapPin, Users, Trash2, FileJson, X, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Schedules = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list' | 'create' | 'bulk'
    const [showCompleted, setShowCompleted] = useState(false); // Toggle

    // Single Form State
    const [form, setForm] = useState({
        trainingName: '', dateTime: '', nominationLastDate: '',
        trainerName: '', location: '', capacity: '', type: 'COA'
    });

    // Bulk Form State
    const [bulkData, setBulkData] = useState('');
    const [bulkType, setBulkType] = useState('COA');

    const fetchSchedules = async () => {
        setLoading(true);
        try {
            const res = await api.get('/schedules');
            setSchedules(res.data.data);
        } catch (err) {}
        setLoading(false);
    };

    useEffect(() => { fetchSchedules(); }, []);

    const handleCreateSingle = async (e) => {
        e.preventDefault();
        const loadingToast = toast.loading('Creating schedule...');
        try {
            const payload = { ...form, nominationStartDate: new Date().toISOString() };
            await api.post('/schedules', payload);
            toast.success('Schedule created!', { id: loadingToast });
            setView('list');
            fetchSchedules();
            setForm({ trainingName: '', dateTime: '', nominationLastDate: '', trainerName: '', location: '', capacity: '', type: 'COA' });
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    const handleBulkCreate = async (e) => {
        e.preventDefault();
        const loadingToast = toast.loading('Processing bulk upload...');
        try {
            const parsedSchedules = JSON.parse(bulkData);
            await api.post('/schedules/bulk', { type: bulkType, schedules: parsedSchedules });
            toast.success('Bulk schedules created!', { id: loadingToast });
            setView('list');
            fetchSchedules();
            setBulkData('');
        } catch (err) {
            toast.error('Invalid JSON format', { id: loadingToast });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this schedule?')) return;
        try {
            await api.delete(`/schedules/${id}`);
            toast.success('Schedule deleted');
            setSchedules(schedules.filter(s => s._id !== id));
        } catch (err) {}
    };

    // Filter schedules based on showCompleted
    const filteredSchedules = schedules.filter(s =>
        showCompleted ? s.status === 'Completed' : s.status !== 'Completed'
    );

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Training Schedules</h1>
                    <p className="text-slate-500 mt-1">Manage training calendar and capacities.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => { setShowCompleted(!showCompleted); setView('list'); }}
                        className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:bg-slate-50 transition-all font-bold text-slate-700"
                    >
                        {showCompleted ? <ToggleRight className="text-indigo-600" size={28}/> : <ToggleLeft className="text-slate-400" size={28}/>}
                        Viewing: {showCompleted ? "Completed" : "Active"}
                    </button>
                    <button onClick={() => setView(view === 'bulk' ? 'list' : 'bulk')} className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 px-5 py-2.5 rounded-xl hover:bg-slate-50 active:scale-95 transition-all font-semibold shadow-sm">
                        {view === 'bulk' ? <X size={18}/> : <FileJson size={18} />} {view === 'bulk' ? 'Cancel' : 'Bulk Create'}
                    </button>
                    <button onClick={() => setView(view === 'create' ? 'list' : 'create')} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all font-semibold shadow-lg shadow-indigo-200">
                        {view === 'create' ? <X size={18}/> : <CalendarPlus size={18} />} {view === 'create' ? 'Cancel' : 'New Schedule'}
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {view === 'create' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-8">
                        <form onSubmit={handleCreateSingle} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <h3 className="col-span-full text-xl font-bold text-slate-800 mb-2 border-b border-slate-100 pb-4">Create Single Schedule</h3>

                            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Name</label><input required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={form.trainingName} onChange={e => setForm({...form, trainingName: e.target.value})} /></div>
                            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Trainer Name</label><input required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={form.trainerName} onChange={e => setForm({...form, trainerName: e.target.value})} /></div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Type</label>
                                <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                                    <option value="COA">COA</option><option value="PIC">PIC</option><option value="Others">Others</option>
                                </select>
                            </div>
                            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Date & Time</label><input type="datetime-local" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={form.dateTime} onChange={e => setForm({...form, dateTime: e.target.value})} /></div>
                            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Nomination Last Date</label><input type="datetime-local" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={form.nominationLastDate} onChange={e => setForm({...form, nominationLastDate: e.target.value})} /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Location</label><input required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={form.location} onChange={e => setForm({...form, location: e.target.value})} /></div>
                                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Capacity</label><input type="number" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={form.capacity} onChange={e => setForm({...form, capacity: e.target.value})} /></div>
                            </div>
                            <div className="col-span-full mt-4"><button type="submit" className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all">Save Schedule</button></div>
                        </form>
                    </motion.div>
                )}

                {view === 'bulk' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-8">
                        <form onSubmit={handleBulkCreate} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Bulk Upload Schedules</h3>
                            <p className="text-sm text-slate-500 mb-6">Paste your JSON array of schedules here.</p>

                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Training Type for Batch</label>
                                <select className="w-64 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" value={bulkType} onChange={e => setBulkType(e.target.value)}>
                                    <option value="COA">COA</option><option value="PIC">PIC</option><option value="Others">Others</option>
                                </select>
                            </div>

                            <textarea required rows={8} placeholder={'[\n  {\n    "trainingName": "Basic COA",\n    "dateTime": "2026-08-15T09:00:00Z",\n    "nominationLastDate": "2026-08-10T23:59:59Z",\n    "trainerName": "John",\n    "location": "Room 1",\n    "capacity": 50\n  }\n]'} className="w-full px-4 py-3 bg-slate-900 text-green-400 font-mono text-sm border border-slate-800 rounded-2xl focus:ring-4 focus:ring-indigo-500/20 outline-none mb-4" value={bulkData} onChange={e => setBulkData(e.target.value)} />
                            <button type="submit" className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all">Process Bulk Upload</button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* List View – Active / Completed based on toggle */}
            <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-700">
                    {showCompleted ? 'Completed Schedules' : 'Active Schedules'} ({filteredSchedules.length})
                </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-full text-center p-10 text-slate-500 font-medium">Loading schedules...</div>
                ) : filteredSchedules.length === 0 ? (
                    <div className="col-span-full text-center p-10 text-slate-500 font-medium bg-white rounded-3xl border border-slate-200">
                        No {showCompleted ? 'completed' : 'active'} schedules found.
                    </div>
                ) : (
                    filteredSchedules.map((sch, i) => (
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} key={sch._id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow relative group">
                            <button onClick={() => handleDelete(sch._id)} className="absolute top-4 right-4 p-2 bg-white text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-sm">
                                <Trash2 size={16} />
                            </button>
                            <div className="p-6 border-b border-slate-100">
                                <div className="flex gap-2 items-center mb-3">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${sch.type === 'PIC' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{sch.type}</span>
                                    <span className="text-xs font-semibold text-slate-400">{new Date(sch.dateTime).toLocaleDateString()}</span>
                                    {sch.status === 'Completed' && (
                                        <span className="ml-auto text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">✓ Completed</span>
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-1">{sch.trainingName}</h3>
                                <p className="text-sm text-slate-500 font-medium flex items-center gap-1"><MapPin size={14}/> {sch.location}</p>
                            </div>
                            <div className="p-6 bg-slate-50 flex-1 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Trainer</p>
                                    <p className="font-semibold text-slate-700">{sch.trainerName}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase">Enrollment</p>
                                    <p className="font-semibold text-slate-700 flex items-center gap-1">
                                        <Users size={14}/> {sch.enrolledCount} / {sch.capacity}
                                    </p>
                                </div>
                                <div className="col-span-full">
                                    <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                                        <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${Math.min((sch.enrolledCount / sch.capacity) * 100, 100)}%` }}></div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </motion.div>
    );
};

export default Schedules;