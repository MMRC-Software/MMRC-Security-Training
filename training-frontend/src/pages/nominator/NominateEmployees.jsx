import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Upload, Trash2, Send, CheckCircle, XCircle, AlertCircle, FileImage, FileText } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const NominateEmployees = () => {
    const [schedules, setSchedules] = useState([]);
    const [selectedSchedule, setSelectedSchedule] = useState('');
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const selectedScheduleObj = schedules.find(s => s._id === selectedSchedule);

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const res = await api.get('/schedules');
                setSchedules(res.data.data);
            } catch (err) { /* ignore */ }
            setLoading(false);
        };
        fetchSchedules();
    }, []);

    // Handle Excel file selection and upload
    const handleExcelChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        const formData = new FormData();
        formData.append('excelFile', file);
        try {
            const res = await api.post('/nominations/upload-excel', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setEmployees(res.data.data.employees);
            toast.success(`Parsed ${res.data.data.employees.length} employees`);
        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors && errors.length) {
                errors.forEach(e => toast.error(e));
            } else {
                toast.error('Failed to parse Excel');
            }
        } finally {
            setUploading(false);
            e.target.value = ''; // reset input
        }
    };

    // Upload a photo or aadhar for a specific employee (by index)
    const handleFileUpload = async (index, field) => {
        const input = document.createElement('input');
        input.type = 'file';
        if (field === 'photo') {
            input.accept = 'image/*';
        } else {
            input.accept = '.pdf';
        }
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const formData = new FormData();
            formData.append(field, file);
            try {
                const res = await api.post('/nominations/upload-temp', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                const filePath = res.data.data.filePath;
                // Update local state
                const updated = [...employees];
                if (field === 'photo') {
                    updated[index].photoPath = filePath;
                    updated[index].fileStatus.photoExists = true;
                } else {
                    updated[index].aadharPath = filePath;
                    updated[index].fileStatus.aadharExists = true;
                }
                setEmployees(updated);
                toast.success(`${field} uploaded successfully`);
            } catch (err) {
                toast.error('Upload failed');
            }
        };
        input.click();
    };

    // Remove an employee from the list
    const removeEmployee = (index) => {
        const updated = employees.filter((_, i) => i !== index);
        setEmployees(updated);
    };

    // Check if all employees have both photo and aadhar
    const allFilesPresent = employees.every(
        emp => emp.fileStatus.photoExists && emp.fileStatus.aadharExists
    );

    // Submit the batch
    const handleSubmitBatch = async () => {
        if (!selectedSchedule) {
            toast.error('Please select a training schedule');
            return;
        }
        if (employees.length === 0) {
            toast.error('No employees to submit');
            return;
        }
        if (!allFilesPresent) {
            toast.error('All employees must have Photo and Aadhar uploaded');
            return;
        }

        // For PIC schedules, ensure workActivity is filled
        if (selectedScheduleObj?.type === 'PIC') {
            const missing = employees.some(emp => !emp.workActivity?.trim());
            if (missing) {
                toast.error('Work Activity is required for PIC schedules');
                return;
            }
        }

        // Build payload: remove fileStatus, extraFields, and map photoPath/aadharPath
        const payload = employees.map(({ fileStatus, extraFields, photoPath, aadharPath, ...rest }) => ({
            ...rest,
            photoPath,   // frontend uses this key
            aadharPath,
            extraFields,
        }));

        setSubmitting(true);
        const loadingToast = toast.loading('Submitting nominations...');
        try {
            await api.post('/nominations/bulk', { scheduleId: selectedSchedule, employees: payload });
            toast.success('Batch nominations submitted successfully!', { id: loadingToast });
            setEmployees([]);
            setSelectedSchedule('');
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error(err.response?.data?.message || 'Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    // Clear all employees
    const clearAll = () => {
        setEmployees([]);
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Bulk Nominate Employees</h1>
                <p className="text-slate-500 mt-1">Upload an Excel file to batch‑nominate employees. All fields are mandatory.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Panel: Schedule & Excel Upload */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <label className="block text-sm font-bold text-slate-700 mb-2">Select Training Schedule</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <select
                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none appearance-none font-semibold text-slate-700"
                                value={selectedSchedule} onChange={(e) => setSelectedSchedule(e.target.value)}
                            >
                                <option value="">-- Choose a Schedule --</option>
                                {schedules.map(sch => (
                                    <option key={sch._id} value={sch._id}>
                                        {sch.trainingName} ({sch.type}) - {new Date(sch.dateTime).toLocaleDateString()}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {selectedScheduleObj?.type === 'PIC' && (
                            <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                                <AlertCircle size={14} /> PIC schedule – Work Activity column is mandatory.
                            </p>
                        )}
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Upload size={20} /> Upload Excel
                        </h3>
                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors">
                            <input
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={handleExcelChange}
                                className="hidden"
                                id="excel-upload"
                                disabled={uploading}
                            />
                            <label htmlFor="excel-upload" className="cursor-pointer block">
                                <Upload className="mx-auto text-slate-400" size={32} />
                                <p className="mt-2 text-sm font-medium text-slate-600">
                                    {uploading ? 'Uploading...' : 'Click to upload Excel file'}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">.xlsx or .xls</p>
                            </label>
                        </div>
                        <div className="mt-4 text-xs text-slate-500">
                            <p><strong>Required columns:</strong></p>
                            <ul className="list-disc list-inside space-y-0.5">
                                <li>Sr no, First Name, Last Name, Contractor Name, Designation, Work Location</li>
                                <li>Date of Birth (YYYY-MM-DD), Contact No, Blood Grp, Employee Type</li>
                                <li>Photo (File Path and Image Only), Aadhar (File Path and Pdf Only)</li>
                                <li>Work Activity (only if PIC schedule selected)</li>
                            </ul>
                        </div>
                    </div>

                    {/* Summary & Actions */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800">Total employees</span>
                            <span className="text-2xl font-extrabold text-indigo-600">{employees.length}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                            <span className="font-bold text-slate-800">Files ready</span>
                            <span className={`text-sm font-bold ${allFilesPresent ? 'text-emerald-600' : 'text-amber-600'}`}>
                {allFilesPresent ? '✅ All set' : '⚠️ Missing files'}
              </span>
                        </div>
                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={handleSubmitBatch}
                                disabled={!allFilesPresent || employees.length === 0 || submitting}
                                className="flex-1 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
                            >
                                <Send size={18} /> {submitting ? 'Submitting...' : 'Submit Batch'}
                            </button>
                            <button
                                onClick={clearAll}
                                disabled={employees.length === 0}
                                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50 disabled:opacity-50"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Employee Table */}
                <div className="lg:col-span-8 bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Employee Preview</h3>
                    <div className="overflow-x-auto">
                        {employees.length === 0 ? (
                            <div className="text-center py-12 text-slate-400">
                                <Upload size={48} className="mx-auto mb-3 opacity-20" />
                                <p>Upload an Excel file to see employees here.</p>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="p-3 text-left font-bold text-slate-500">#</th>
                                    <th className="p-3 text-left font-bold text-slate-500">Name</th>
                                    <th className="p-3 text-left font-bold text-slate-500 hidden md:table-cell">Contractor</th>
                                    <th className="p-3 text-left font-bold text-slate-500 hidden lg:table-cell">Designation</th>
                                    <th className="p-3 text-left font-bold text-slate-500 hidden xl:table-cell">Work Location</th>
                                    <th className="p-3 text-left font-bold text-slate-500">Photo</th>
                                    <th className="p-3 text-left font-bold text-slate-500">Aadhar</th>
                                    <th className="p-3 text-right font-bold text-slate-500">Action</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                {employees.map((emp, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-3 font-mono text-slate-400">{idx + 1}</td>
                                        <td className="p-3 font-semibold text-slate-800">
                                            {emp.firstName} {emp.lastName}
                                            <div className="text-xs text-slate-400">{emp.employeeType}</div>
                                        </td>
                                        <td className="p-3 text-slate-600 hidden md:table-cell">{emp.contractorName}</td>
                                        <td className="p-3 text-slate-600 hidden lg:table-cell">{emp.designation}</td>
                                        <td className="p-3 text-slate-600 hidden xl:table-cell">{emp.workLocation}</td>
                                        <td className="p-3">
                                            {emp.fileStatus.photoExists ? (
                                                <CheckCircle size={18} className="text-emerald-500" />
                                            ) : (
                                                <button
                                                    onClick={() => handleFileUpload(idx, 'photo')}
                                                    className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-xs font-semibold"
                                                >
                                                    <FileImage size={14} /> Upload
                                                </button>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            {emp.fileStatus.aadharExists ? (
                                                <CheckCircle size={18} className="text-emerald-500" />
                                            ) : (
                                                <button
                                                    onClick={() => handleFileUpload(idx, 'aadhar')}
                                                    className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-xs font-semibold"
                                                >
                                                    <FileText size={14} /> Upload
                                                </button>
                                            )}
                                        </td>
                                        <td className="p-3 text-right">
                                            <button
                                                onClick={() => removeEmployee(idx)}
                                                className="text-slate-400 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                    {employees.length > 0 && (
                        <div className="mt-4 text-xs text-slate-400 flex items-center gap-2">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Green check = file present</span>
                            <span className="ml-3 inline-block w-2 h-2 rounded-full bg-amber-500" />
                            <span>Click "Upload" to add missing file</span>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default NominateEmployees;