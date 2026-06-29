// TrainingSchedules/index.jsx
import { useState, useEffect } from 'react';
import * as trainingService from '../../services/trainingService';
import ScheduleForm from './components/ScheduleForm';
import BulkUploadModal from './components/BulkUploadModal'; // new import
import ScheduleList from './components/ScheduleList.jsx'

const TrainingSchedules = () => {
    const [schedules, setSchedules] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [showBulkUpload, setShowBulkUpload] = useState(false);

    const fetchSchedules = async () => {
        const data = await trainingService.getSchedules();
        setSchedules(data);
    };

    useEffect(() => { fetchSchedules(); }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete schedule?')) {
            await trainingService.deleteSchedule(id);
            fetchSchedules();
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header with actions */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Training Schedules</h2>
                <div className="flex flex-wrap gap-2 mt-3 sm:mt-0">
                    <button
                        onClick={() => setShowBulkUpload(true)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors flex items-center"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Upload Excel
                    </button>
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors flex items-center"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Schedule
                    </button>
                </div>
            </div>

            {/* Schedule List */}
            <ScheduleList schedules={schedules} onEdit={(s) => { setEditing(s); setShowForm(true); }} onDelete={handleDelete} />

            {/* Modals */}
            {showForm && (
                <ScheduleForm
                    initialData={editing}
                    onClose={() => {
                        setShowForm(false);
                        setEditing(null);
                        fetchSchedules();
                    }}
                />
            )}
            {showBulkUpload && (
                <BulkUploadModal
                    onClose={() => setShowBulkUpload(false)}
                    onSuccess={fetchSchedules}
                />
            )}
        </div>
    );
};

export default TrainingSchedules;