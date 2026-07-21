import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar, Save, UserCheck, UserX, Download, Briefcase,
    Eye, X, User, Phone, MapPin, Calendar as CalIcon, Droplet,
    Building, FileText, Image as ImageIcon, File
} from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const MarkAttendance = () => {
    const [schedules, setSchedules] = useState([]);
    const [selectedSchedule, setSelectedSchedule] = useState('');
    const [employees, setEmployees] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [activities, setActivities] = useState({});
    const [loading, setLoading] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null); // for modal

    const selectedScheduleObj = schedules.find(s => s._id === selectedSchedule);
    const isPIC = selectedScheduleObj?.type === 'PIC';

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const res = await api.get('/schedules');
                setSchedules(res.data.data);
            } catch (err) {}
        };
        fetchSchedules();
    }, []);

    const fetchEmployees = async (scheduleId) => {
        if (!scheduleId) return setEmployees([]);
        setLoading(true);
        try {
            const res = await api.get(`/training/employees?scheduleId=${scheduleId}`);
            setEmployees(res.data.data);

            const initialAttendance = {};
            const initialActivities = {};
            res.data.data.forEach(emp => {
                const hist = emp.trainingHistory.find(th => th.scheduleId === scheduleId);
                if (hist && hist.attendance !== 'Pending') {
                    initialAttendance[emp._id] = hist.attendance;
                }
                initialActivities[emp._id] = emp.workActivity || '';
            });
            setAttendance(initialAttendance);
            setActivities(initialActivities);
        } catch (err) {}
        setLoading(false);
    };

    const getFileUrl = (filePath) => {
        if (!filePath) return null;
        const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
        // Use the backend base URL (without /api) – adjust as needed
        const baseUrl = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:5001';
        return `${baseUrl}/${cleanPath}`;
    };

    const handleScheduleChange = (e) => {
        const val = e.target.value;
        setSelectedSchedule(val);
        fetchEmployees(val);
    };

    const toggleAttendance = (employeeId, status) => {
        setAttendance(prev => ({ ...prev, [employeeId]: status }));
    };

    const handleActivityChange = (empId, value) => {
        setActivities(prev => ({ ...prev, [empId]: value }));
    };

    const handleSubmit = async () => {
        const records = Object.keys(activities).map(empId => ({
            employeeId: empId,
            attendance: attendance[empId] || 'Pending',
            workActivity: activities[empId]
        }));

        if (records.length === 0) return toast.error('No changes to save.');

        const loadingToast = toast.loading('Saving roster modifications...');
        try {
            await api.put('/training/attendance', { scheduleId: selectedSchedule, records });
            toast.success('Attendance and activities saved!', { id: loadingToast });
            fetchEmployees(selectedSchedule);
        } catch (err) {
            toast.dismiss(loadingToast);
        }
    };

    const handleDownloadExcel = async () => {
        if (!selectedSchedule) return;
        const loadingToast = toast.loading('Generating Excel Roster...');
        try {
            const response = await api.get(`/training/export-excel/${selectedSchedule}`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'Trainee_Roster.xlsx');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            toast.success('Excel downloaded!', { id: loadingToast });
        } catch (error) {
            toast.error('Failed to download Excel', { id: loadingToast });
        }
    };

    // Open modal with employee details
    const openModal = (emp) => {
        setSelectedEmployee(emp);
    };

    const closeModal = () => {
        setSelectedEmployee(null);
    };

    return (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Mark Attendance & Export</h1>
                <p className="text-slate-500 mt-1">Verify trainee attendance, update work activities, and download Excel rosters.</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8 max-w-xl">
                <label className="block text-sm font-bold text-slate-700 mb-2">Select Active Schedule</label>
                <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none appearance-none font-semibold text-slate-700"
                        value={selectedSchedule} onChange={handleScheduleChange}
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
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h3 className="font-bold text-slate-800">Enrolled Employees ({employees.length})</h3>
                        <div className="flex gap-3">
                            <button
                                onClick={handleDownloadExcel}
                                className="bg-white text-indigo-700 border border-indigo-200 px-5 py-2 rounded-xl font-bold hover:bg-indigo-50 transition-all flex items-center gap-2 shadow-sm"
                            >
                                <Download size={18} /> Export Excel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="bg-indigo-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-200"
                            >
                                <Save size={18} /> Save Changes
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-white border-b border-slate-100">
                            <tr>
                                <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider">Employee</th>
                                <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Department</th>
                                {isPIC && (
                                    <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider">Work Activity (editable)</th>
                                )}
                                <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider text-right">Attendance</th>
                                <th className="p-5 text-sm font-bold text-slate-400 uppercase tracking-wider text-center">Details</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan={isPIC ? 5 : 4} className="text-center p-10 text-slate-500">Loading trainees...</td></tr>
                            ) : employees.length === 0 ? (
                                <tr><td colSpan={isPIC ? 5 : 4} className="text-center p-10 text-slate-500">No employees enrolled.</td></tr>
                            ) : (
                                employees.map((emp, i) => (
                                    <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} key={emp._id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-5">
                                            <p className="font-bold text-slate-800">{emp.fullName || `${emp.firstName} ${emp.lastName}`}</p>
                                            <p className="text-xs text-slate-500">{emp.designation}</p>
                                        </td>
                                        <td className="p-5 hidden sm:table-cell">
                                            <span className="bg-slate-100 px-3 py-1 rounded-lg text-xs font-semibold text-slate-600">{emp.department}</span>
                                        </td>
                                        {isPIC && (
                                            <td className="p-5">
                                                <div className="relative max-w-xs">
                                                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                                    <input
                                                        type="text"
                                                        className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium outline-none focus:border-indigo-500"
                                                        value={activities[emp._id] || ''}
                                                        onChange={(e) => handleActivityChange(emp._id, e.target.value)}
                                                        placeholder="Enter work activity..."
                                                    />
                                                </div>
                                            </td>
                                        )}
                                        <td className="p-5 flex justify-end">
                                            <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                                                <button
                                                    onClick={() => toggleAttendance(emp._id, 'Present')}
                                                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${attendance[emp._id] === 'Present' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'}`}
                                                >
                                                    <UserCheck size={16}/> Present
                                                </button>
                                                <button
                                                    onClick={() => toggleAttendance(emp._id, 'Absent')}
                                                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${attendance[emp._id] === 'Absent' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'}`}
                                                >
                                                    <UserX size={16}/> Absent
                                                </button>
                                            </div>
                                        </td>
                                        <td className="p-5 text-center">
                                            <button
                                                onClick={() => openModal(emp)}
                                                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                                                title="View Details"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Employee Details Modal */}
            <AnimatePresence>
                {selectedEmployee && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={closeModal}
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-2xl font-extrabold text-slate-800">Employee Details</h2>
                                <button onClick={closeModal} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Left Column: Photo & Aadhar */}
                                <div className="space-y-4">
                                    {/* Photo */}
                                    {selectedEmployee.photo ? (
                                        <div className="mt-1 border border-slate-200 rounded-xl overflow-hidden max-w-[200px]">
                                            <img
                                                src={getFileUrl(selectedEmployee.photo)}
                                                alt="Employee Photo"
                                                className="w-full h-auto object-cover"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = '/placeholder-image.png';
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate-400 italic mt-1">No photo uploaded</p>
                                    )}

                                    {/* Aadhar */}
                                    {selectedEmployee.aadhar ? (
                                        <a
                                            href={getFileUrl(selectedEmployee.aadhar)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-1 inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-colors"
                                        >
                                            <File size={16} /> View PDF
                                        </a>
                                    ) : (
                                        <p className="text-sm text-slate-400 italic mt-1">No Aadhar uploaded</p>
                                    )}
                                </div>

                                {/* Right Column: Personal Info */}
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                            <User size={14} /> Full Name
                                        </p>
                                        <p className="font-bold text-slate-800">{selectedEmployee.fullName || `${selectedEmployee.firstName} ${selectedEmployee.lastName}`}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                                <CalIcon size={14} /> Date of Birth
                                            </p>
                                            <p className="text-sm font-medium">{new Date(selectedEmployee.dob).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                                <Droplet size={14} /> Blood Group
                                            </p>
                                            <p className="text-sm font-medium">{selectedEmployee.bloodGroup || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                            <Phone size={14} /> Contact
                                        </p>
                                        <p className="text-sm font-medium">{selectedEmployee.contactNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                            <Briefcase size={14} /> Designation
                                        </p>
                                        <p className="text-sm font-medium">{selectedEmployee.designation}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                            <Building size={14} /> Contractor
                                        </p>
                                        <p className="text-sm font-medium">{selectedEmployee.contractorName}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                            <MapPin size={14} /> Work Location
                                        </p>
                                        <p className="text-sm font-medium">{selectedEmployee.workLocation}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee Type</p>
                                        <p className="text-sm font-medium">{selectedEmployee.employeeType || 'Employee'}</p>
                                    </div>
                                    {selectedEmployee.workActivity && (
                                        <div>
                                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Work Activity</p>
                                            <p className="text-sm font-medium text-indigo-700">{selectedEmployee.workActivity}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default MarkAttendance;