import { useState, useEffect } from 'react';
import * as deptService from '../../services/departmentService';
import InternalTrainerList from './components/InternalTrainerList';
import CreateInternalTrainerForm from './components/CreateInternalTrainerForm';

const InternalTrainers = () => {
    const [trainers, setTrainers] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const fetchTrainers = async () => {
        try {
            const data = await deptService.getInternalTrainers();
            setTrainers(data);
        } catch (error) {
            console.error('Failed to fetch internal trainers:', error);
        }
    };

    useEffect(() => {
        fetchTrainers();
    }, []);

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Internal Trainers</h2>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Add Internal Trainer
                </button>
            </div>
            <InternalTrainerList trainers={trainers} />
            {showForm && (
                <CreateInternalTrainerForm
                    onClose={() => {
                        setShowForm(false);
                        fetchTrainers();
                    }}
                />
            )}
        </div>
    );
};

export default InternalTrainers;