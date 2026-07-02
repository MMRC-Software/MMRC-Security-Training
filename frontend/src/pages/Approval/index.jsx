import { useState, useEffect } from 'react';
import * as deptService from '../../services/departmentService';
import PendingApprovalList from './components/PendingApprovalList';
import DepartmentNominationsList from './components/DepartmentNominationsList';
import SendToSecurityList from './components/SendToSecurityList';

const Approval = () => {
    const [nominations, setNominations] = useState([]);
    const [loading, setLoading] = useState(true);
    // State to keep track of the currently active tab
    const [activeTab, setActiveTab] = useState('approve');

    const fetchNominations = async () => {
        setLoading(true);
        try {
            const data = await deptService.getDepartmentNominations();
            setNominations(data);
        } catch (error) {
            console.error("Error fetching nominations:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNominations();
    }, []);

    const handleApprove = async (selectedIds) => {
        await deptService.approveNominations({ nominationIds: selectedIds });
        fetchNominations();
    };

    const handleSendToSecurity = async (selectedIds) => {
        await deptService.sendToSecurity({ nominationIds: selectedIds });
        fetchNominations();
    };

    // Filter lists
    const pending = nominations.filter(n => !n.approvedByHead);

    const readyToSend = nominations.filter(n =>
        n.approvedByHead &&
        !n.sentToSecurity &&
        n.attendanceStatus === 'present' &&
        (n.trainingType !== 'PIC' || n.isPassed === true)
    );

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                {/* Header Section */}
                <div className="px-6 py-5 border-b border-gray-200 sm:flex sm:items-center sm:justify-between bg-gray-50/50">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Approval Dashboard</h2>
                        <p className="mt-1 text-sm text-gray-500">Manage department training approvals and security handoffs.</p>
                    </div>
                    <div className="mt-3 sm:mt-0 sm:ml-4">
                        <button
                            onClick={fetchNominations}
                            className="inline-flex items-center text-sm font-medium bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg border border-gray-300 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121 12m-7-8v1c0 1.1.9 2 2 2h5" />
                            </svg>
                            Refresh Data
                        </button>
                    </div>
                </div>

                {/* Horizontal Navigation Tabs */}
                <div className="border-b border-gray-200 px-6 bg-white">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">

                        {/* Tab: Approve */}
                        <button
                            onClick={() => setActiveTab('approve')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-all ${
                                activeTab === 'approve'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            Pending Approvals
                            <span className={`ml-2.5 py-0.5 px-2.5 rounded-full text-xs font-semibold ${
                                activeTab === 'approve'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-gray-100 text-gray-600'
                            }`}>
                                {pending.length}
                            </span>
                        </button>

                        {/* Tab: Sent to Security */}
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-all ${
                                activeTab === 'security'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            Send to Security
                            <span className={`ml-2.5 py-0.5 px-2.5 rounded-full text-xs font-semibold ${
                                activeTab === 'security'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-gray-100 text-gray-600'
                            }`}>
                                {readyToSend.length}
                            </span>
                        </button>

                        {/* Tab: View All */}
                        <button
                            onClick={() => setActiveTab('viewAll')}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-all ${
                                activeTab === 'viewAll'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            All Department Nominations
                            <span className="ml-2.5 py-0.5 px-2.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                                {nominations.length}
                            </span>
                        </button>
                    </nav>
                </div>

                {/* Tab Panel Content */}
                <div className="p-6 bg-white min-h-[400px]">
                    <div className="transition-opacity duration-200">
                        {activeTab === 'approve' && (
                            <div className="space-y-4">
                                <div className="text-sm text-gray-500 pb-2">Showing nominations requiring managerial clearance.</div>
                                <PendingApprovalList nominations={pending} onApprove={handleApprove} />
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="space-y-4">
                                <div className="text-sm text-gray-500 pb-2">Showing approved candidates who have attended training and are cleared for security.</div>
                                <SendToSecurityList nominations={readyToSend} onSend={handleSendToSecurity} />
                            </div>
                        )}

                        {activeTab === 'viewAll' && (
                            <div className="space-y-4">
                                <div className="text-sm text-gray-500 pb-2">A comprehensive historical log of all department submissions.</div>
                                <DepartmentNominationsList nominations={nominations} />
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Approval;