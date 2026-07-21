import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    ShieldCheck,
    UserX,
    Loader2,
    CheckCircle2,
    XCircle,
    Briefcase,
    Clock,
    AlertTriangle
} from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// Helper to construct file URL from relative path (strip /api from base)
const getFileUrl = (filePath) => {
    if (!filePath) return null;
    const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
    const baseUrl = API_BASE_URL.replace(/\/api\/?$/, ''); // remove trailing /api
    return `${baseUrl}/${cleanPath}`;
};

const DigitalCard = () => {
    const { coa } = useParams();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [photoError, setPhotoError] = useState(false);

    useEffect(() => {
        const fetchCard = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/public/card/${coa}`);
                setEmployee(res.data.data);
            } catch (err) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchCard();
    }, [coa]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-500" size={48} />
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
                <div className="bg-red-500/10 p-4 rounded-full mb-4">
                    <UserX size={48} className="text-red-500" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">Card Not Found</h1>
                <p className="text-slate-400">The requested COA number ({coa}) is invalid or does not exist.</p>
            </div>
        );
    }

    // --- Data Processing ---
    const latestTraining = employee.validity && employee.validity.length > 0
        ? employee.validity[employee.validity.length - 1]
        : {};

    // Determine card orientation based on training type
    const trainingType = latestTraining.trainingType || 'COA'; // fallback to COA
    const isCOA = trainingType === 'COA';  // COA → vertical, PIC → horizontal

    const isCardIssued = employee.trainingHistory?.some(th => th.status === 'Card Issued');

    const isValid = latestTraining.validUpto
        ? new Date(latestTraining.validUpto).setHours(0, 0, 0, 0) >= new Date().setHours(0, 0, 0, 0)
        : false;

    const isContractor = employee.contractorName && employee.contractorName.toLowerCase() !== 'n/a';
    const workerType = isContractor ? 'Contractor' : 'Direct Employee';

    const fullName = employee.fullName || `${employee.firstName} ${employee.lastName}`.trim();
    const dob = employee.dob ? new Date(employee.dob).toLocaleDateString('en-GB') : '-';

    // Photo URL
    const photoUrl = getFileUrl(employee.photo);

    // Background color based on employee type (matching backend)
    const empType = employee.employeeType || 'Employee';
    let cardBg = '#ffffff';
    if (empType === 'Employee') cardBg = '#ffffff';
    else if (empType === 'Contractor') cardBg = '#e6f0fa';
    else if (empType === 'Other') cardBg = '#e8f5e9';

    // Fallback photo placeholder
    const photoElement = photoUrl ? (
        <img
            src={photoUrl}
            alt="Employee Photo"
            className="w-full h-full object-cover"
            onError={() => setPhotoError(true)}
        />
    ) : (
        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 bg-slate-200">
            Photo<br />not<br />uploaded
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 sm:p-8 font-sans">

            {/* ==========================================
                DIGITAL VERIFICATION DASHBOARD
                ========================================== */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-3xl mb-8 space-y-4"
            >
                <div className="text-center mb-6">
                    <h1 className="text-slate-300 text-sm font-semibold uppercase tracking-widest">Digital Verification Portal</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    {/* Status Panel 1: Validity */}
                    <div className={`flex items-center p-4 rounded-xl border ${isValid ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                        <div className={`p-3 rounded-full mr-4 ${isValid ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                            {isValid ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                        </div>
                        <div>
                            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">ID Status</p>
                            <p className={`text-lg font-bold ${isValid ? 'text-emerald-400' : 'text-red-400'}`}>
                                {isValid ? 'Active & Valid' : 'Expired / Invalid'}
                            </p>
                        </div>
                    </div>

                    {/* Status Panel 2: Entity Type */}
                    <div className="flex items-center p-4 rounded-xl border bg-indigo-500/10 border-indigo-500/30">
                        <div className="p-3 rounded-full mr-4 bg-indigo-500/20 text-indigo-400">
                            <Briefcase size={24} />
                        </div>
                        <div>
                            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Affiliation</p>
                            <p className="text-lg font-bold text-indigo-400">
                                {workerType}
                            </p>
                        </div>
                    </div>

                    {/* Status Panel 3: Security & Issuance */}
                    <div className={`flex items-center p-4 rounded-xl border ${isCardIssued ? 'bg-blue-500/10 border-blue-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
                        <div className={`p-3 rounded-full mr-4 ${isCardIssued ? 'bg-blue-500/20 text-blue-400' : 'bg-amber-500/20 text-amber-400'}`}>
                            {isCardIssued ? <ShieldCheck size={24} /> : <AlertTriangle size={24} />}
                        </div>
                        <div>
                            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Security Cleared</p>
                            <p className={`text-lg font-bold ${isCardIssued ? 'text-blue-400' : 'text-amber-400'}`}>
                                {isCardIssued ? 'Card Issued' : 'Pending Issuance'}
                            </p>
                        </div>
                    </div>

                </div>
            </motion.div>

            {/* ==========================================
                PHYSICAL ID CARD PREVIEW
                ========================================== */}
            {isCOA ? (
                // ----------------- VERTICAL CARD (COA) -----------------
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="w-full max-w-md rounded-xl shadow-2xl overflow-hidden border-2 border-slate-700 relative"
                    style={{ backgroundColor: cardBg }}
                >
                    <div className="absolute top-4 right-4 flex flex-col items-center">
                        <ShieldCheck size={28} className="text-emerald-600 drop-shadow-md" />
                        <span className="text-[9px] font-bold text-emerald-700 mt-1 uppercase tracking-wider">Verified</span>
                    </div>

                    <div className="p-5 text-center border-b-4 border-[#90ee90]">
                        <h2 className="text-xl font-extrabold text-[#1a4da1] tracking-tight">Maha Mumbai Metro</h2>
                    </div>

                    <div className="bg-[#90ee90] py-2 text-center border-b border-[#1a4da1]">
                        <h3 className="text-sm font-bold text-slate-900 uppercase">Certificate of Authorization (COA)</h3>
                    </div>

                    <div className="p-4 bg-white">
                        <table className="w-full text-sm border-collapse border border-[#1a4da1]">
                            <tbody>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 font-bold bg-slate-50 w-1/3">Name</td>
                                <td className="border border-[#1a4da1] p-2 font-semibold text-slate-800" colSpan="2">
                                    {fullName}
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 font-bold bg-slate-50">COA No.</td>
                                <td className="border border-[#1a4da1] p-2 font-bold text-indigo-700 text-lg" colSpan="2">
                                    {employee.coaNumber || 'N/A'}
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 font-bold bg-slate-50">Contractor</td>
                                <td className="border border-[#1a4da1] p-2">{employee.contractorName || 'N/A'}</td>
                                <td className="border border-[#1a4da1] p-0 w-24 text-center align-middle" rowSpan="5">
                                    <div className="w-full h-[110px] overflow-hidden">
                                        {photoError ? (
                                            <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 bg-slate-200">
                                                Photo<br />not<br />uploaded
                                            </div>
                                        ) : (
                                            photoElement  // <img> with object-fit:cover
                                        )}
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 font-bold bg-slate-50">Job Title</td>
                                <td className="border border-[#1a4da1] p-2">{employee.designation}</td>
                            </tr>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 font-bold bg-slate-50">Location</td>
                                <td className="border border-[#1a4da1] p-2 text-xs">{employee.workLocation}</td>
                            </tr>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 font-bold bg-slate-50">DOB</td>
                                <td className="border border-[#1a4da1] p-2">{dob}</td>
                            </tr>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 font-bold bg-slate-50">Blood Grp</td>
                                <td className="border border-[#1a4da1] p-2 font-bold text-red-600">{employee.bloodGroup || '-'}</td>
                            </tr>
                            </tbody>
                        </table>

                        <table className="w-full text-xs border-collapse border border-[#1a4da1] mt-[-1px]">
                            <thead>
                            <tr className="bg-[#90ee90]">
                                <th className="border border-[#1a4da1] p-2 text-center w-1/3">Briefing Date</th>
                                <th className="border border-[#1a4da1] p-2 text-center w-1/3">Valid Upto</th>
                                <th className="border border-[#1a4da1] p-2 text-center w-1/3">Authority</th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr>
                                <td className="border border-[#1a4da1] p-2 text-center h-12 font-semibold">
                                    {latestTraining.trainingDate ? new Date(latestTraining.trainingDate).toLocaleDateString('en-GB') : '-'}
                                </td>
                                <td className={`border border-[#1a4da1] p-2 text-center font-bold ${isValid ? 'text-emerald-700' : 'text-red-600'}`}>
                                    {latestTraining.validUpto ? new Date(latestTraining.validUpto).toLocaleDateString('en-GB') : '-'}
                                </td>
                                <td className="border border-[#1a4da1] p-2 text-center italic text-[10px]">
                                    {latestTraining.authorityName || 'Pending'}
                                </td>
                            </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className="p-3 text-center" style={{ backgroundColor: cardBg }}>
                        <p className="text-[10px] font-bold text-slate-800 leading-tight">Only for the use on MMMOCL-Line2A /Line7 and Charkop Depot</p>
                        <p className="text-[8px] text-slate-600 mt-1">*This card does not entitle the holder to travel free on the Metro train.</p>
                    </div>
                </motion.div>
            ) : (
                // ----------------- HORIZONTAL CARD (PIC) -----------------
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden border-2 border-[#1a4da1] relative flex flex-col"
                    style={{ backgroundColor: cardBg }}
                >
                    <div className="absolute top-3 right-4 flex flex-col items-center">
                        <ShieldCheck size={28} className="text-emerald-600 drop-shadow-md" />
                        <span className="text-[9px] font-bold text-emerald-700 mt-1 uppercase tracking-wider">Verified</span>
                    </div>

                    {/* Header */}
                    <div className="p-4 text-center border-b-2 border-[#1a4da1] bg-[#e6eef7]">
                        <h2 className="text-2xl font-extrabold text-[#1a4da1] tracking-tight">Maha Mumbai Metro</h2>
                    </div>

                    <div className="flex flex-col md:flex-row">
                        {/* Left Col - Photo */}
                        <div className="w-full md:w-[220px] bg-slate-50 p-6 border-b md:border-b-0 md:border-r border-[#1a4da1] flex flex-col items-center justify-center">
                            <div className="w-32 h-40 bg-slate-200 flex items-center justify-center text-sm text-slate-500 rounded border border-[#1a4da1] overflow-hidden">
                                {photoError ? (
                                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 bg-slate-200">
                                        Photo<br />not<br />uploaded
                                    </div>
                                ) : (
                                    photoElement
                                )}
                            </div>
                            <div className="mt-4 font-bold text-[#1a4da1] text-xl">PIC</div>
                        </div>

                        {/* Right Col - Details */}
                        <div className="w-full flex-1 flex flex-col">
                            <div className="bg-[#1a4da1] text-white py-2 text-center font-bold text-sm uppercase">
                                Certificate of Authorization (COA)
                            </div>

                            <div className="p-4 bg-white flex-1 flex flex-col justify-between gap-4">
                                <table className="w-full text-sm border-collapse border border-[#1a4da1]">
                                    <tbody>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 font-bold bg-[#eef3fc] w-1/3">Name</td>
                                        <td className="border border-[#1a4da1] p-2 font-semibold text-slate-800">{fullName}</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 font-bold bg-[#eef3fc]">COA No.</td>
                                        <td className="border border-[#1a4da1] p-2 font-bold text-indigo-700 text-lg">{employee.coaNumber || 'N/A'}</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 font-bold bg-[#eef3fc]">Contractor</td>
                                        <td className="border border-[#1a4da1] p-2">{employee.contractorName || 'N/A'}</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 font-bold bg-[#eef3fc]">Job Title</td>
                                        <td className="border border-[#1a4da1] p-2">{employee.designation}</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 font-bold bg-[#eef3fc]">Work Location</td>
                                        <td className="border border-[#1a4da1] p-2">{employee.workLocation}</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 font-bold bg-[#eef3fc]">Date of Birth</td>
                                        <td className="border border-[#1a4da1] p-2">{dob}</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 font-bold bg-[#eef3fc]">Blood Group</td>
                                        <td className="border border-[#1a4da1] p-2 font-bold text-red-600">{employee.bloodGroup || '-'}</td>
                                    </tr>
                                    </tbody>
                                </table>

                                <table className="w-full text-sm border-collapse border border-[#1a4da1]">
                                    <thead>
                                    <tr className="bg-[#90ee90]">
                                        <th className="border border-[#1a4da1] p-2 text-center w-1/3">Briefing Date</th>
                                        <th className="border border-[#1a4da1] p-2 text-center w-1/3">Valid Upto</th>
                                        <th className="border border-[#1a4da1] p-2 text-center w-1/3">Issuing Authority</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr>
                                        <td className="border border-[#1a4da1] p-2 text-center font-semibold">
                                            {latestTraining.trainingDate ? new Date(latestTraining.trainingDate).toLocaleDateString('en-GB') : '-'}
                                        </td>
                                        <td className={`border border-[#1a4da1] p-2 text-center font-bold ${isValid ? 'text-emerald-700' : 'text-red-600'}`}>
                                            {latestTraining.validUpto ? new Date(latestTraining.validUpto).toLocaleDateString('en-GB') : '-'}
                                        </td>
                                        <td className="border border-[#1a4da1] p-2 text-center italic text-xs">
                                            {latestTraining.authorityName || 'Pending'}
                                        </td>
                                    </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-3 bg-[#e6eef7] text-center border-t border-[#1a4da1]">
                        <p className="text-xs font-bold text-slate-800">Only for the use on MMMOCL-Line2A /Line7 and Charkop Depot</p>
                        <p className="text-[10px] text-slate-600 mt-1">*This card does not entitle the holder to travel free on the Metro train.</p>
                    </div>
                </motion.div>
            )}

            <div className="mt-8 text-center space-y-2">
                <p className="text-slate-500 text-xs max-w-sm mx-auto">
                    This digital ID is securely generated and verified by the Training Management System.
                </p>
                <div className="flex items-center justify-center space-x-2 text-slate-600 text-xs">
                    <Clock size={14} />
                    <span>Last checked: {new Date().toLocaleTimeString()}</span>
                </div>
            </div>
        </div>
    );
};

export default DigitalCard;