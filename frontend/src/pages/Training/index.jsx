import { useState, useEffect } from 'react';
import * as trainingService from '../../services/trainingService';
import SessionList from './components/SessionList';
import SessionForm from './components/SessionForm';

const Training = () => {
    const [sessions, setSessions] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const fetchSessions = async () => {
        const data = await trainingService.getSessions();
        setSessions(data);
    };

    useEffect(() => { fetchSessions(); }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Delete session?')) {
            await trainingService.deleteSession(id);
            fetchSessions();
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Training Sessions</h2>
                <button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-blue-600 text-white px-4 py-2 rounded">Add Session</button>
            </div>
            <SessionList sessions={sessions} onEdit={(s) => { setEditing(s); setShowForm(true); }} onDelete={handleDelete} />
            {showForm && (
                <SessionForm
                    initialData={editing}
                    onClose={() => { setShowForm(false); setEditing(null); fetchSessions(); }}
                />
            )}
        </div>
    );
};

export default Training;