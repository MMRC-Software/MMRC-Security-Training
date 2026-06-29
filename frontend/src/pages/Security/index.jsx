import { useState, useEffect } from 'react';
import * as securityService from '../../services/securityService';
import PendingCardsList from './components/PendingCardsList';
import RequestCorrection from './components/RequestCorrection';
import IssueCard from './components/IssueCard';

const Security = () => {
    const [pendings, setPendings] = useState([]);
    const [selectedNom, setSelectedNom] = useState(null);
    const [showCorrection, setShowCorrection] = useState(false);
    const [showIssue, setShowIssue] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchPending = async () => {
        setLoading(true);
        try {
            const data = await securityService.getPendingCards();
            setPendings(data);
        } catch (error) {
            // handle error
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPending(); }, []);

    const refresh = () => fetchPending();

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
                    <h2 className="text-2xl font-bold text-gray-800">Security – Card Issuance</h2>
                    <button
                        onClick={refresh}
                        className="text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded-md transition"
                    >
                        Refresh
                    </button>
                </div>

                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-700">
                            Pending Cards
                            <span className="ml-2 text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {pendings.length}
              </span>
                        </h3>
                    </div>
                    <PendingCardsList
                        nominations={pendings}
                        onRequestCorrection={(n) => { setSelectedNom(n); setShowCorrection(true); }}
                        onIssue={(n) => { setSelectedNom(n); setShowIssue(true); }}
                    />
                </div>
            </div>

            {showCorrection && selectedNom && (
                <RequestCorrection
                    nomination={selectedNom}
                    onClose={() => { setShowCorrection(false); setSelectedNom(null); refresh(); }}
                />
            )}
            {showIssue && selectedNom && (
                <IssueCard
                    nomination={selectedNom}
                    onClose={() => { setShowIssue(false); setSelectedNom(null); refresh(); }}
                />
            )}
        </div>
    );
};

export default Security;