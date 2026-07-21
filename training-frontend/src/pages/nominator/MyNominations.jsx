import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, Download, Archive, Layers } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const MyNominations = () => {
    const [nominations, setNominations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadingFor, setUploadingFor] = useState(null);
    const [docName, setDocName] = useState('');
    const [docUrl, setDocUrl] = useState('');

    const fetchNominations = async () => {
        setLoading(true);
        try {
            const res = await api.get('/nominations/status');
            setNominations(res.data.data);
        } catch (err) {}
        setLoading(false);
    };

    useEffect(() => { fetchNominations(); }, []);

    const handleUpload = async (e, employeeId) => {
        e.preventDefault();
        const loadingToast = toast.loading('Uploading Verification File...');
        try {
            await api.post('/nominations/documents', { employeeId, name: docName, fileUrl: docUrl });
            toast.success('Document linked to deployment profile!', { id: loadingToast });
            setUploadingFor(null); setDocName(''); setDocUrl('');
            fetchNominations();
        } catch (err) { toast.dismiss(loadingToast); }
    };

    const handleDownloadCard = async (employeeId, employeeName) => {
        const loadingToast = toast.loading('Compiling PDF elements...');
        try {
            const response = await api.get(`/nominations/download-card/${employeeId}`, { responseType: 'blob' });
            const safeName = (employeeName || 'Employee').replace(/\s+/g, '_');
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `COA_Card_${safeName}.pdf`);
            document.body.appendChild(link); link.click();
            link.parentNode.removeChild(link); window.URL.revokeObjectURL(url);
            toast.success('PDF saved!', { id: loadingToast });
        } catch (error) { toast.error('Download failure', { id: loadingToast }); }
    };

    const handleDownloadZip = async (scheduleId) => {
        const loadingToast = toast.loading('Compiling Schedule Card Archive...');
        try {
            const response = await api.get(`/nominations/download-zip/${scheduleId}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/zip' }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Batch_Cards_${scheduleId.slice(-6)}.zip`);
            document.body.appendChild(link); link.click();
            link.parentNode.removeChild(link); window.URL.revokeObjectURL(url);
            toast.success('ZIP Archive extraction success!', { id: loadingToast });
        } catch (error) { toast.error('No issued cards ready in this block yet.', { id: loadingToast }); }
    };

    // Structural Grouping Matrix logic
    const groupedBySchedule = nominations.reduce((acc, emp) => {
        const activeHistory = emp.trainingHistory?.[emp.trainingHistory.length - 1];
        if (activeHistory) {
            const scheduleId = activeHistory.scheduleId;
            if (!acc[scheduleId]) acc[scheduleId] = [];
            acc[scheduleId].push({ ...emp, activeHistory });
        }
        return acc;
    }, {});

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">My Nominations</h1>
                <p className="text-slate-500 mt-1">Track workflows, bind documents, and extract completed card profiles.</p>
            </div>

            {Object.entries(groupedBySchedule).map(([scheduleId, emps]) => {
                const hasIssued = emps.some(e => e.activeHistory.status === 'Card Issued');
                return (
                    <div key={scheduleId} className="mb-10 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Layers size={18}/> Block Schedule Ref: {scheduleId.slice(-6)}</h3>
                            {hasIssued && (
                                <button onClick={() => handleDownloadZip(scheduleId)} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-slate-800 transition-all shadow-md">
                                    <Archive size={14}/> Download All Issued Cards (ZIP)
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {emps.map(nom => (
                                <div key={nom._id} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-3">
                                            <h4 className="font-bold text-slate-800 text-base">{nom.fullName || `${nom.firstName} ${nom.lastName}`}</h4>
                                            <span className="text-[10px] font-bold uppercase bg-white border px-2 py-0.5 rounded shadow-sm text-slate-600">{nom.activeHistory.status}</span>
                                        </div>
                                        <div className="text-xs text-slate-500 mb-4 space-y-0.5">
                                            <p>Contractor: {nom.contractorName}</p>
                                            <p>Activity Context: <span className="font-semibold text-indigo-600">{nom.workActivity || 'Generic / COA'}</span></p>
                                        </div>
                                    </div>

                                    <div>
                                        {nom.activeHistory.status === 'Card Issued' && (
                                            <button onClick={() => handleDownloadCard(nom._id, nom.fullName)} className="w-full mb-3 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-bold flex justify-center items-center gap-1">
                                                <Download size={14}/> Save Card PDF
                                            </button>
                                        )}

                                        {/* Document Attachment Controls Staging Area */}
                                        <div className="space-y-1 max-h-24 overflow-y-auto mb-3">
                                            {nom.documents?.map((d, idx) => (
                                                <a key={idx} href={d.fileUrl} target="_blank" rel="noreferrer" className="block text-[11px] font-semibold text-indigo-600 truncate hover:underline">📄 {d.name}</a>
                                            ))}
                                        </div>

                                        <AnimatePresence mode="wait">
                                            {uploadingFor === nom._id ? (
                                                <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={(e) => handleUpload(e, nom._id)} className="space-y-2 bg-white p-2.5 rounded-xl border">
                                                    <input required placeholder="File Header Title" className="w-full text-xs p-2 bg-slate-50 border rounded outline-none" value={docName} onChange={e => setDocName(e.target.value)} />
                                                    <input required placeholder="Resource URL String" className="w-full text-xs p-2 bg-slate-50 border rounded outline-none" value={docUrl} onChange={e => setDocUrl(e.target.value)} />
                                                    <div className="flex gap-2 text-[10px] font-bold">
                                                        <button type="submit" className="flex-1 bg-indigo-600 text-white py-1 rounded">Save</button>
                                                        <button type="button" onClick={() => setUploadingFor(null)} className="flex-1 bg-slate-100 py-1">Cancel</button>
                                                    </div>
                                                </motion.form>
                                            ) : (
                                                <button onClick={() => setUploadingFor(nom._id)} className="w-full border border-dashed border-slate-300 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-white transition-colors">
                                                    + Link Reference Document
                                                </button>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </motion.div>
    );
};

export default MyNominations;