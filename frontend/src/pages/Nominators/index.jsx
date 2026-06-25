import { useState, useEffect } from 'react';
import * as deptService from '../../services/departmentService';
import NominatorList from './components/NominatorList';
import CreateNominatorForm from './components/CreateNominatorForm';

const Nominators = () => {
    const [nominators, setNominators] = useState([]);
    const [showForm, setShowForm] = useState(false);

    const fetchNominators = async () => {
        const data = await deptService.getNominators();
        setNominators(data);
    };

    useEffect(() => { fetchNominators(); }, []);

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Nominators</h2>
                <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded">Add Nominator</button>
            </div>
            <NominatorList nominators={nominators} />
            {showForm && <CreateNominatorForm onClose={() => { setShowForm(false); fetchNominators(); }} />}
        </div>
    );
};

export default Nominators;