import { useState, useEffect } from 'react';
import * as deptService from '../../services/departmentService';
import PendingApprovalList from './components/PendingApprovalList';
import DepartmentNominationsList from './components/DepartmentNominationsList';
import SendToSecurityList from './components/SendToSecurityList';

const Approval = () => {
    const [nominations, setNominations] = useState([]);

    const fetchNominations = async () => {
        const data = await deptService.getDepartmentNominations();
        setNominations(data);
    };

    useEffect(() => { fetchNominations(); }, []);

    const handleApprove = async (selectedIds) => {
        await deptService.approveNominations({ nominationIds: selectedIds });
        fetchNominations();
    };

    const handleSendToSecurity = async (selectedIds) => {
        await deptService.sendToSecurity({ nominationIds: selectedIds });
        fetchNominations();
    };

    const pending = nominations.filter(n => !n.approvedByHead);
    const approvedNotSent = nominations.filter(n => n.approvedByHead && !n.sentToSecurity);

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Approval</h2>

            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-2">Pending Approvals</h3>
                <PendingApprovalList nominations={pending} onApprove={handleApprove} />
            </div>

            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-2">Send to Security</h3>
                <SendToSecurityList nominations={approvedNotSent} onSend={handleSendToSecurity} />
            </div>

            <div>
                <h3 className="text-xl font-semibold mb-2">All Department Nominations</h3>
                <DepartmentNominationsList nominations={nominations} />
            </div>
        </div>
    );
};

export default Approval;