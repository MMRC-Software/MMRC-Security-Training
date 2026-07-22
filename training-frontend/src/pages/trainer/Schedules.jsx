import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarPlus, Calendar, MapPin, Users, Trash2, FileSpreadsheet, X, ToggleLeft, ToggleRight, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Schedules = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list'); // 'list' | 'create' | 'bulk'
    const [showCompleted, setShowCompleted] = useState(false);

    // Single Form State
    const [form, setForm] = useState({
        trainingName: '', dateTime: '', nominationLastDate: '',
        trainerName: '', location: '', capacity: '', type: 'COA'
    });

    // Bulk Excel State – each row now stores separate date/time strings
    const [excelData, setExcelData] = useState([]);
    const [fileName, setFileName] = useState('');
    const [bulkSubmitting, setBulkSubmitting] = useState(false);

    const fetchSchedules = async () => {
        setLoading(true);
        try {
            const res = await api.get('/schedules');
            setSchedules(res.data.data);
        } catch (err) {
            toast.error('Failed to load schedules');
        }
        setLoading(false);
    };

    useEffect(() => { fetchSchedules(); }, []);

    // -------------------------
    // Helper: convert Excel value to date string (YYYY-MM-DD)
    // -------------------------
    const toDateString = (value) => {
        if (!value) return '';
        if (typeof value === 'string') {
            // check if it matches YYYY-MM-DD
            if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
            // try to parse as date
            const d = new Date(value);
            if (!isNaN(d)) return d.toISOString().split('T')[0];
            return '';
        }
        if (value instanceof Date) {
            if (!isNaN(value)) return value.toISOString().split('T')[0];
            return '';
        }
        if (typeof value === 'number') {
            // Excel serial number (days since 1900-01-01)
            try {
                const d = new Date((value - (25567 + 1)) * 86400 * 1000); // approx
                if (!isNaN(d)) return d.toISOString().split('T')[0];
            } catch (e) {}
            return '';
        }
        return '';
    };

    // -------------------------
    // Helper: convert Excel time string (HH:MM:SS AM/PM) to 24h (HH:mm)
    // -------------------------
    const toTime24 = (value) => {
        if (!value) return '';
        const str = String(value).trim();
        // Try to parse "HH:MM:SS AM/PM" or "HH:MM AM/PM"
        const match = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i);
        if (match) {
            let hours = parseInt(match[1]);
            const minutes = match[2];
            const seconds = match[3] || '00';
            const modifier = match[4].toUpperCase();
            if (modifier === 'PM' && hours < 12) hours += 12;
            if (modifier === 'AM' && hours === 12) hours = 0;
            return `${String(hours).padStart(2, '0')}:${minutes}`;
        }
        // fallback: try to parse as Date
        try {
            const d = new Date(str);
            if (!isNaN(d)) {
                return d.toTimeString().slice(0, 5);
            }
        } catch (e) {}
        return '';
    };

    // -------------------------
    // Helper: convert Excel value to string for other fields
    // -------------------------
    const toString = (value) => {
        if (value === undefined || value === null) return '';
        return String(value).trim();
    };

    // -------------------------
    // Excel Upload & Parse
    // -------------------------
    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const data = new Uint8Array(ev.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(firstSheet);

                const parsed = rows.map((row, index) => {
                    // Extract and convert each field
                    const trainingDate = toDateString(row['Training Date (YYYY-MM-DD)']);
                    const trainingTime = toTime24(row['Training Time (HH:MM AM/PM)']);
                    const nominationDate = toDateString(row['Nomination Last Date (YYYY-MM-DD)']);
                    const capacity = parseInt(toString(row['Capacity']));
                    const finalCapacity = isNaN(capacity) ? null : capacity;

                    return {
                        _id: `row-${index}`,
                        trainingName: toString(row['Training Name']),
                        trainerName: toString(row['Trainer Name']),
                        type: toString(row['Training Type']),
                        trainingDate: trainingDate,
                        trainingTime: trainingTime,
                        nominationLastDate: nominationDate,
                        location: toString(row['Location']),
                        capacity: finalCapacity,
                        _original: { ...row }
                    };
                });

                setExcelData(parsed);
                setFileName(file.name);
                toast.success(`Parsed ${parsed.length} rows`);
            } catch (err) {
                toast.error('Failed to parse Excel file');
                console.error(err);
            }
        };
        reader.readAsArrayBuffer(file);
        e.target.value = '';
    };

    // Update a field in a specific row
    const updateExcelRow = (id, field, value) => {
        setExcelData(prev =>
            prev.map(row =>
                row._id === id ? { ...row, [field]: value } : row
            )
        );
    };

    // Validate a single row (using the separate fields)
    const validateRow = (row) => {
        const errors = {};
        if (!row.trainingName) errors.trainingName = 'Required';
        if (!row.trainerName) errors.trainerName = 'Required';
        if (!row.type) errors.type = 'Required';
        if (!row.trainingDate) errors.trainingDate = 'Required';
        if (!row.trainingTime) errors.trainingTime = 'Required';
        if (!row.nominationLastDate) errors.nominationLastDate = 'Required';
        if (!row.location) errors.location = 'Required';
        if (row.capacity === null || row.capacity === undefined || row.capacity <= 0) {
            errors.capacity = 'Must be a positive number';
        }
        // Validate type enum
        if (row.type && !['COA', 'PIC', 'Others'].includes(row.type)) {
            errors.type = 'Must be COA, PIC, or Others';
        }
        return errors;
    };

    const isRowValid = (row) => {
        const errors = validateRow(row);
        return Object.keys(errors).length === 0;
    };

    // Submit all valid rows
    const handleBulkSubmit = async () => {
        const invalidRows = excelData.filter(row => !isRowValid(row));
        if (invalidRows.length > 0) {
            toast.error(`${invalidRows.length} row(s) have errors. Please fix them.`);
            return;
        }

        // Build schedules array with combined dateTime and nominationLastDate as ISO strings
        const schedulesToSend = excelData.map(row => {
            const dateTimeStr = `${row.trainingDate}T${row.trainingTime}:00`; // e.g., "2026-09-20T09:30:00"
            const nominationLastDateStr = row.nominationLastDate;

            return {
                trainingName: row.trainingName,
                trainerName: row.trainerName,
                type: row.type,
                dateTime: dateTimeStr,
                nominationLastDate: nominationLastDateStr,
                location: row.location,
                capacity: row.capacity,
            };
        });

        setBulkSubmitting(true);
        const loadingToast = toast.loading('Uploading schedules...');
        try {
            await api.post('/schedules/bulk', { schedules: schedulesToSend });
            toast.success('All schedules created!', { id: loadingToast });
            setExcelData([]);
            setFileName('');
            setView('list');
            fetchSchedules();
        } catch (err) {
            toast.error('Bulk upload failed', { id: loadingToast });
            console.error(err);
        } finally {
            setBulkSubmitting(false);
        }
    };

    const clearBulk = () => {
        setExcelData([]);
        setFileName('');
        setView('list');
    };

    // -------------------------
    // Delete Schedule
    // -------------------------
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this schedule?')) return;
        try {
            await api.delete(`/schedules/${id}`);
            toast.success('Schedule deleted');
            setSchedules(schedules.filter(s => s._id !== id));
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    // Filter schedules
    const filteredSchedules = schedules.filter(s =>
        showCompleted ? s.status === 'Completed' : s.status !== 'Completed'
    );

    // -------------------------
    // Render
    // -------------------------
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
                        {view === 'bulk' ? <X size={18}/> : <FileSpreadsheet size={18} />} {view === 'bulk' ? 'Cancel' : 'Bulk Upload'}
                    </button>
                    <button onClick={() => setView(view === 'create' ? 'list' : 'create')} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all font-semibold shadow-lg shadow-indigo-200">
                        {view === 'create' ? <X size={18}/> : <CalendarPlus size={18} />} {view === 'create' ? 'Cancel' : 'New Schedule'}
                    </button>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {/* ----- Single Create Form ----- */}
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

                {/* ----- Bulk Upload (Excel) ----- */}
                {view === 'bulk' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-8">
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Bulk Upload via Excel</h3>
                            <p className="text-sm text-slate-500 mb-6">
                                Upload an Excel file with the following columns (in order):
                                {/*<span className="block text-xs font-mono bg-slate-100 p-2 rounded mt-1">
                                    Sr no, Training Name, Trainer Name, Training Type, Training Date (YYYY-MM-DD), Training Time (HH:MM:SS AM/PM), Nomination Last Date (YYYY-MM-DD), Location, Capacity
                                </span>*/}
                            </p>

                            {/* File Input */}
                            <div className="flex items-center gap-4 mb-6">
                                <label className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-5 py-2.5 rounded-xl cursor-pointer hover:bg-indigo-100 transition-all border border-indigo-200">
                                    <Upload size={18} />
                                    Choose Excel File
                                    <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
                                </label>
                                {fileName && <span className="text-sm font-medium text-slate-600">{fileName}</span>}
                                {excelData.length > 0 && (
                                    <button onClick={clearBulk} className="text-sm text-red-500 hover:text-red-700 font-medium">Clear</button>
                                )}
                            </div>

                            {/* Preview Cards */}
                            {excelData.length > 0 && (
                                <div className="space-y-4">
                                    {excelData.map((row, idx) => {
                                        const errors = validateRow(row);
                                        const hasError = Object.keys(errors).length > 0;
                                        return (
                                            <div key={row._id} className={`border rounded-2xl p-4 transition-all ${hasError ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'}`}>
                                                <div className="flex items-center justify-between mb-3">
                                                    <span className="font-semibold text-slate-600">Row #{idx + 1}</span>
                                                    {hasError ? (
                                                        <span className="flex items-center gap-1 text-red-500 text-sm"><AlertCircle size={16} /> Has errors</span>
                                                    ) : (
                                                        <span className="flex items-center gap-1 text-green-500 text-sm"><CheckCircle size={16} /> Valid</span>
                                                    )}
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Training Name</label>
                                                        <input
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.trainingName ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.trainingName}
                                                            onChange={e => updateExcelRow(row._id, 'trainingName', e.target.value)}
                                                        />
                                                        {errors.trainingName && <span className="text-red-500 text-xs">{errors.trainingName}</span>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Trainer Name</label>
                                                        <input
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.trainerName ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.trainerName}
                                                            onChange={e => updateExcelRow(row._id, 'trainerName', e.target.value)}
                                                        />
                                                        {errors.trainerName && <span className="text-red-500 text-xs">{errors.trainerName}</span>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Type</label>
                                                        <input
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.type ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.type}
                                                            onChange={e => updateExcelRow(row._id, 'type', e.target.value)}
                                                            placeholder="COA/PIC/Others"
                                                        />
                                                        {errors.type && <span className="text-red-500 text-xs">{errors.type}</span>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Location</label>
                                                        <input
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.location ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.location}
                                                            onChange={e => updateExcelRow(row._id, 'location', e.target.value)}
                                                        />
                                                        {errors.location && <span className="text-red-500 text-xs">{errors.location}</span>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Training Date</label>
                                                        <input
                                                            type="date"
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.trainingDate ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.trainingDate}
                                                            onChange={e => updateExcelRow(row._id, 'trainingDate', e.target.value)}
                                                        />
                                                        {errors.trainingDate && <span className="text-red-500 text-xs">{errors.trainingDate}</span>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Training Time (24h)</label>
                                                        <input
                                                            type="time"
                                                            step="60"
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.trainingTime ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.trainingTime}
                                                            onChange={e => updateExcelRow(row._id, 'trainingTime', e.target.value)}
                                                        />
                                                        {errors.trainingTime && <span className="text-red-500 text-xs">{errors.trainingTime}</span>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Nomination Last Date</label>
                                                        <input
                                                            type="date"
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.nominationLastDate ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.nominationLastDate}
                                                            onChange={e => updateExcelRow(row._id, 'nominationLastDate', e.target.value)}
                                                        />
                                                        {errors.nominationLastDate && <span className="text-red-500 text-xs">{errors.nominationLastDate}</span>}
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-semibold text-slate-500">Capacity</label>
                                                        <input
                                                            type="number"
                                                            className={`w-full px-3 py-1.5 rounded-lg border ${errors.capacity ? 'border-red-400 bg-red-50' : 'border-slate-200'} focus:ring-2 focus:ring-indigo-500 outline-none`}
                                                            value={row.capacity ?? ''}
                                                            onChange={e => updateExcelRow(row._id, 'capacity', e.target.value === '' ? null : parseInt(e.target.value))}
                                                            placeholder="Enter number"
                                                        />
                                                        {errors.capacity && <span className="text-red-500 text-xs">{errors.capacity}</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div className="flex justify-end gap-4 pt-4 border-t">
                                        <button
                                            onClick={clearBulk}
                                            className="px-6 py-2.5 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleBulkSubmit}
                                            disabled={bulkSubmitting}
                                            className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                        >
                                            {bulkSubmitting ? 'Uploading...' : 'Upload All'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ----- Schedule List ----- */}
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