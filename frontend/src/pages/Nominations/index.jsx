// Nominate/index.jsx (modified)
import { useState, useEffect } from 'react';
import * as nominationService from '../../services/nominationService';
import * as trainingService from '../../services/trainingService';
import NominateForm from './components/NominateForm';
import BulkNominateModal from './components/BulkNominateModal';

const Nominate = () => {
    const [schedules, setSchedules] = useState([]);
    const [result, setResult] = useState(null);
    const [showBulkModal, setShowBulkModal] = useState(false);
    // Toast state
    const [toast, setToast] = useState({ message: '', type: '' });

    useEffect(() => {
        trainingService.getSchedules().then(setSchedules).catch(() => {});
    }, []);

    // Helper to show a toast and auto‑hide after 3.5s
    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast({ message: '', type: '' }), 3500);
    };

    const handleNominate = async (data) => {
        try {
            const res = await nominationService.nominateEmployees(data);
            setResult(res);
            // Also show a toast for manual nomination if needed
            // showToast('Manual nomination completed successfully!', 'success');
        } catch (err) {
            alert('Nomination failed: ' + err.message);
        }
    };

    // Called when bulk modal finishes successfully
    const handleBulkSuccess = (succeededCount) => {
        setShowBulkModal(false);
        // Show a positive toast with the number of successful nominations
        showToast(`✅ Bulk nomination completed! ${succeededCount} employee(s) nominated.`, 'success');
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 relative">
            {/* Toast Notification */}
            {toast.message && (
                <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg text-white text-sm font-medium transition-all duration-300 ease-in-out ${
                    toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                }`}>
                    {toast.message}
                </div>
            )}

            <div className="max-w-5xl mx-auto">
                {/* ... existing header and content ... */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Nominate Employees</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Register employees for training programs – manually or via bulk Excel upload.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowBulkModal(true)}
                        className="mt-3 sm:mt-0 inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Bulk Upload Excel
                    </button>
                </div>

                {/* Manual Form */}
                <NominateForm schedules={schedules} onSubmit={handleNominate} />

                {/* Result Summary (unchanged) */}
                {result && (
                    <div className="mt-6 p-6 bg-white rounded-xl shadow-sm border border-gray-200">
                        <h4 className="font-semibold text-gray-900 mb-3">Results Summary</h4>
                        <pre className="text-xs bg-gray-50 p-4 rounded-lg overflow-x-auto text-gray-700 border border-gray-200 font-mono max-h-60 overflow-y-auto">
                            {JSON.stringify(result, null, 2)}
                        </pre>
                    </div>
                )}
            </div>

            {/* Bulk Upload Modal - pass onSuccess with count */}
            {showBulkModal && (
                <BulkNominateModal
                    schedules={schedules}
                    onClose={() => setShowBulkModal(false)}
                    onSuccess={handleBulkSuccess}  // now receives succeeded count
                />
            )}
        </div>
    );
};

export default Nominate;