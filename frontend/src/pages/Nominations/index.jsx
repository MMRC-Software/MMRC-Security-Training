import { useState, useEffect } from 'react';
import * as nominationService from '../../services/nominationService';
import * as trainingService from '../../services/trainingService';
import NominateForm from './components/NominateForm';

const Nominate = () => {
    const [schedules, setSchedules] = useState([]);
    const [result, setResult] = useState(null);

    useEffect(() => {
        trainingService.getSchedules().then(setSchedules).catch(() => {});
    }, []);

    const handleNominate = async (data) => {
        const res = await nominationService.nominateEmployees(data);
        setResult(res);
        // optionally show success
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Nominate Employees</h2>
            <NominateForm schedules={schedules} onSubmit={handleNominate} />
            {result && (
                <div className="mt-4 p-4 bg-gray-100 rounded">
                    <h4 className="font-bold">Results:</h4>
                    <pre className="text-sm">{JSON.stringify(result, null, 2)}</pre>
                </div>
            )}
        </div>
    );
};

export default Nominate;