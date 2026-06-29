// Nominate/index.jsx
import { useState, useEffect } from 'react';
import * as nominationService from '../../services/nominationService';
import * as trainingService from '../../services/trainingService';
import NominateForm from './components/NominateForm';
import BulkNominateModal from './components/BulkNominateModal';

const Nominate = () => {
    const [schedules, setSchedules] = useState([]);
    const [result, setResult] = useState(null);
    const [showBulkModal, setShowBulkModal] = useState(false);

    useEffect(() => {
        trainingService.getSchedules().then(setSchedules).catch(() => {});
    }, []);

    const handleNominate = async (data) => {
        try {
            const res = await nominationService.nominateEmployees(data);
            setResult(res);
        } catch (err) {
            alert('Nomination failed: ' + err.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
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

                {/* Result Summary */}
                {result && (
                    <div className="mt-6 p-6 bg-white rounded-xl shadow-sm border border-gray-200">
                        <h4 className="font-semibold text-gray-900 mb-3">Results Summary</h4>
                        <pre className="text-xs bg-gray-50 p-4 rounded-lg overflow-x-auto text-gray-700 border border-gray-200 font-mono max-h-60 overflow-y-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
                    </div>
                )}
            </div>

            {/* Bulk Upload Modal */}
            {showBulkModal && (
                <BulkNominateModal
                    schedules={schedules}
                    onClose={() => setShowBulkModal(false)}
                    onSuccess={() => {
                        // Optionally refresh the list of nominations (if displayed elsewhere)
                        setShowBulkModal(false);
                    }}
                />
            )}
        </div>
    );
};

export default Nominate;