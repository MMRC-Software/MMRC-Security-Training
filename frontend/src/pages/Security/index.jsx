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

    const fetchPending = async () => {
        const data = await securityService.getPendingCards();
        setPendings(data);
    };

    useEffect(() => { fetchPending(); }, []);

    const refresh = () => fetchPending();

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Security - Card Issuance</h2>
            <PendingCardsList nominations={pendings} onRequestCorrection={(n) => { setSelectedNom(n); setShowCorrection(true); }} onIssue={(n) => { setSelectedNom(n); setShowIssue(true); }} />
            {showCorrection && selectedNom && <RequestCorrection nomination={selectedNom} onClose={() => { setShowCorrection(false); setSelectedNom(null); refresh(); }} />}
            {showIssue && selectedNom && <IssueCard nomination={selectedNom} onClose={() => { setShowIssue(false); setSelectedNom(null); refresh(); }} />}
        </div>
    );
};

export default Security;