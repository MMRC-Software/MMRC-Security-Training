import { useState, useEffect } from 'react';
import * as internalTrainerService from '../../services/internalTrainerService';
import * as employeeService from '../../services/employeeService';
import RenewalRequestForm from './components/RenewalRequestForm';
import RenewalList from './components/RenewalList';

const Renewals = () => {
    const [employees, setEmployees] = useState([]);
    const [renewals, setRenewals] = useState([]);

    const fetchData = async () => {
        const emps = await employeeService.getEmployees();
        setEmployees(emps);
        // For internal trainer, we can fetch their renewal requests if we have an endpoint
    };

    useEffect(() => { fetchData(); }, []);

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Card Renewals</h2>
            <RenewalRequestForm employees={employees} />
            <div className="mt-8">
                <h3 className="text-xl font-semibold mb-2">My Renewal Requests</h3>
                <RenewalList renewals={renewals} />
            </div>
        </div>
    );
};
export default Renewals;