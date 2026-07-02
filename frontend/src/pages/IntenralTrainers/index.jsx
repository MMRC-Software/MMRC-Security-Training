import { useState, useEffect } from 'react';
import * as deptService from '../../services/departmentService';
import InternalTrainerList from './components/InternalTrainerList.jsx';
import CreateInternalTrainerForm from './components/CreateInternalTrainerForm';

const InternalTrainers = () => {
    const [trainers, setTrainers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchTrainers = async () => {
        setLoading(true);
        try {
            const data = await deptService.getInternalTrainers();
            setTrainers(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTrainers(); }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center flex-wrap gap-2">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Internal Trainers</h2>
                        <p className="text-sm text-gray-500">
                            Manage internal trainers for your department.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm transition"
                    >
                        <span className="mr-2">➕</span> Add Internal Trainer
                    </button>
                </div>

                <div className="p-6">
                    <InternalTrainerList trainers={trainers} onRefresh={fetchTrainers} />
                </div>
            </div>

            {showForm && (
                <CreateInternalTrainerForm
                    onClose={() => { setShowForm(false); fetchTrainers(); }}
                />
            )}
        </div>
    );
};

export default InternalTrainers;