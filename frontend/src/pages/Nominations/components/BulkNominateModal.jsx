import { useState } from 'react';
import { bulkNominate } from '../../../services/nominationService';

import * as XLSX from 'xlsx';

const BulkNominateModal = ({ schedules, onClose, onSuccess }) => {
    const [scheduleId, setScheduleId] = useState('');
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            const ext = selected.name.split('.').pop().toLowerCase();
            if (!['xlsx', 'xls'].includes(ext)) {
                setError('Please select an Excel file (.xlsx or .xls)');
                setFile(null);
                return;
            }
            setFile(selected);
            setError('');
        }
    };

    const downloadTemplate = () => {
        const headers = ['Srno', 'Email', 'Employee Name', 'Employee ID', 'Training Type', 'Designation', 'Contact'];
        const sampleData = [
            headers,
            ['1', 'john@example.com', 'John Doe', 'EMP001', 'COA', 'Manager', '9876543210'],
            ['2', 'jane@example.com', 'Jane Smith', 'EMP002', 'PIC', 'Engineer', '9876543211'],
        ];
        const ws = XLSX.utils.aoa_to_sheet(sampleData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Nominations');
        XLSX.writeFile(wb, 'nomination_template.xlsx');
    };


    const handleUpload = async () => {
        if (!scheduleId) {
            setError('Please select a schedule');
            return;
        }
        if (!file) {
            setError('Please choose an Excel file');
            return;
        }
        setUploading(true);
        setError('');
        try {
            const data = await bulkNominate(scheduleId, file);
            setResult(data);
            if (data.results.succeeded > 0) {
                // Call onSuccess with the count of successful nominations
                onSuccess(data.results.succeeded);
            }
        }  catch (err) {
            const msg = err.response?.data?.message || 'Upload failed. Please try again.';
            setError(msg);
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        if (!uploading) onClose();
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Bulk Nomination Upload</h3>
                    <p className="text-sm text-gray-500 mb-4">
                        Upload an Excel file with employee details. Headers must be in row 2, data from row 3.
                        Required columns: Email, Employee Name, Training Type (COA/PIC/Others).
                        Optional: Employee ID, Designation, Contact.
                    </p>

                    {!result ? (
                        <>
                            {/* Schedule selection */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Schedule</label>
                                <select
                                    value={scheduleId}
                                    onChange={(e) => setScheduleId(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="">Choose a schedule...</option>
                                    {schedules.map((s) => (
                                        <option key={s._id} value={s._id}>
                                            {s.title} ({new Date(s.startDate).toLocaleDateString()})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* File upload */}
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                                <input
                                    type="file"
                                    accept=".xlsx,.xls"
                                    onChange={handleFileChange}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                                />
                                {file && <p className="mt-2 text-sm text-gray-700">Selected: {file.name}</p>}
                            </div>

                            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                                    disabled={uploading}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleUpload}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                                    disabled={!scheduleId || !file || uploading}
                                >
                                    {uploading ? 'Uploading...' : 'Upload & Nominate'}
                                </button>
                            </div>
                        </>
                    ) : (
                        // Result summary
                        <div>
                            <div className={`p-4 rounded-md ${result.results.failed > 0 ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'}`}>
                                <h4 className="font-semibold text-gray-900">Import Summary</h4>
                                <p className="text-sm">{result.message}</p>
                                <div className="mt-2 flex space-x-4 text-sm">
                                    <span className="text-green-700">✓ Succeeded: {result.results.succeeded}</span>
                                    <span className="text-red-700">✗ Failed: {result.results.failed}</span>
                                    <span className="text-gray-600">Total: {result.results.total}</span>
                                </div>
                                {result.results.errors.length > 0 && (
                                    <details className="mt-3">
                                        <summary className="cursor-pointer text-sm font-medium text-red-600">
                                            View {result.results.errors.length} error(s)
                                        </summary>
                                        <div className="mt-2 max-h-60 overflow-y-auto">
                                            <table className="min-w-full text-xs border border-gray-200">
                                                <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-2 py-1 border">Row</th>
                                                    <th className="px-2 py-1 border">Email</th>
                                                    <th className="px-2 py-1 border">Reason</th>
                                                </tr>
                                                </thead>
                                                <tbody>
                                                {result.results.errors.map((err, idx) => (
                                                    <tr key={idx}>
                                                        <td className="px-2 py-1 border">{err.row}</td>
                                                        <td className="px-2 py-1 border">{err.email}</td>
                                                        <td className="px-2 py-1 border text-red-600">{err.reason}</td>
                                                    </tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </details>
                                )}
                            </div>
                            <div className="flex justify-end mt-4">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                            <button
                                type="button"
                                onClick={downloadTemplate}
                                className="text-sm text-blue-600 hover:underline mb-4"
                            >
                                📄 Download Sample Template
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BulkNominateModal;