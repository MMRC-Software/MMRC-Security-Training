import { useState, useEffect } from 'react';
import * as trainingService from '../../services/trainingService';
import ScheduleList from './components/ScheduleList';
import ScheduleForm from './components/ScheduleForm';

const TrainingSchedules = () => {
    const [schedules, setSchedules] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);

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
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Training Schedules</h2>
                <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded">Add Schedule</button>
            </div>
            <ScheduleList schedules={schedules} onEdit={(s) => { setEditing(s); setShowForm(true); }} onDelete={handleDelete} />
            {showForm && <ScheduleForm initialData={editing} onClose={() => { setShowForm(false); setEditing(null); fetchSchedules(); }} />}
        </div>
    );
};

export default TrainingSchedules;