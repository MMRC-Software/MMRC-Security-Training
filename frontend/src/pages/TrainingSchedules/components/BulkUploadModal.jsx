import { useState } from 'react';
import {bulkUploadSchedules} from "../../../services/trainingService";

const BulkUploadModal = ({ onClose, onSuccess }) => {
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

    const handleUpload = async () => {
        if (!file) {
            setError('Please choose a file first');
            return;
        }
        setUploading(true);
        setError('');
        try {
            const data = await bulkUploadSchedules(file);
            setResult(data);
            if (data.createdSchedules && data.createdSchedules.length > 0) {
                onSuccess();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const handleClose = () => {
        if (!uploading) {
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6 max-h-screen overflow-y-auto">
                <h3 className="text-xl font-bold mb-4">Bulk Upload Schedules</h3>

                {!result ? (
                    <>
                        <p className="text-sm text-gray-600 mb-4">
                            Upload an Excel file (.xlsx/.xls) with a header row (case‑insensitive) containing the following columns:
                            <br />
                            <strong>Required:</strong> Srno, Training Name, Start Date, Start Time, End Date, End Time,
                            Nomination Start Date, Nomination End Date, Location, COA, PIC, Others,
                            <strong> PIC Total Marks, PIC Passing Marks</strong> (optional, default 100 and 40 if missing).
                            <br />
                            <span className="text-xs text-gray-500">The header row is detected automatically by looking for "Srno", "Training Name", and "Start Date".</span>
                        </p>
                        <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center">
                            <input
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={handleFileChange}
                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                            {file && <p className="mt-2 text-sm text-gray-700">Selected: {file.name}</p>}
                        </div>
                        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                        <div className="flex justify-end space-x-2 mt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                                disabled={uploading}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleUpload}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                disabled={!file || uploading}
                            >
                                {uploading ? 'Uploading...' : 'Upload'}
                            </button>
                        </div>
                    </>
                ) : (
                    <div>
                        <div className={`p-4 rounded-md ${result.errors.length > 0 ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'}`}>
                            <h4 className="font-semibold">Import Summary</h4>
                            <p>{result.message}</p>
                            {result.errors.length > 0 && (
                                <details className="mt-2">
                                    <summary className="cursor-pointer text-sm font-medium text-red-600">
                                        {result.errors.length} error(s) occurred
                                    </summary>
                                    <ul className="mt-1 text-sm text-red-700 list-disc pl-4">
                                        {result.errors.map((err, idx) => (
                                            <li key={idx}>Row {err.row}: {err.message}</li>
                                        ))}
                                    </ul>
                                </details>
                            )}
                        </div>
                        <div className="flex justify-end mt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BulkUploadModal;