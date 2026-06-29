import { useState, useEffect } from 'react';
import * as deptService from '../../services/departmentService';
import PendingApprovalList from './components/PendingApprovalList';
import DepartmentNominationsList from './components/DepartmentNominationsList';
import SendToSecurityList from './components/SendToSecurityList';

const Approval = () => {
    const [nominations, setNominations] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNominations = async () => {
        setLoading(true);
        try {
            const data = await deptService.getDepartmentNominations();
            setNominations(data);
        } catch (error) {
            // handle error
        } finally {
            setLoading(false);
        }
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
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-800">Approval Dashboard</h2>
                    <button
                        onClick={fetchNominations}
                        className="text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded-md transition"
                    >
                        Refresh
                    </button>
                </div>

                <div className="p-6 space-y-8">
                    {/* Pending Approvals */}
                    <section>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-700">
                                Pending Approvals
                                <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {pending.length}
                </span>
                            </h3>
                        </div>
                        <PendingApprovalList nominations={pending} onApprove={handleApprove} />
                    </section>

                    {/* Send to Security */}
                    <section>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-700">
                                Send to Security
                                <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {approvedNotSent.length}
                </span>
                            </h3>
                        </div>
                        <SendToSecurityList nominations={approvedNotSent} onSend={handleSendToSecurity} />
                    </section>

                    {/* All Department Nominations */}
                    <section>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-700">
                                All Department Nominations
                                <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {nominations.length}
                </span>
                            </h3>
                        </div>
                        <DepartmentNominationsList nominations={nominations} />
                    </section>
                </div>
            </div>
        </div>
    );
};

export default Approval;