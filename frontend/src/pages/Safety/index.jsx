import { useState, useEffect } from 'react';
import * as safetyService from '../../services/safetyService';
import AttendanceList from './components/AttendanceList';
import MarkAttendance from './components/MarkAttendance';
import UploadPhoto from './components/UploadPhoto';

const Safety = () => {
    const [nominations, setNominations] = useState([]);
    const [selectedNom, setSelectedNom] = useState(null);
    const [showMark, setShowMark] = useState(false);
    const [showPhoto, setShowPhoto] = useState(false);

    const fetchNominations = async () => {
        const data = await safetyService.getAllNominations();
        setNominations(data);
    };

    useEffect(() => { fetchNominations(); }, []);

    const refresh = () => fetchNominations();

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Safety - Attendance & Photos</h2>
            <AttendanceList nominations={nominations} onMark={(n) => { setSelectedNom(n); setShowMark(true); }} onUploadPhoto={(n) => { setSelectedNom(n); setShowPhoto(true); }} />
            {showMark && selectedNom && <MarkAttendance nomination={selectedNom} onClose={() => { setShowMark(false); setSelectedNom(null); refresh(); }} />}
            {showPhoto && selectedNom && <UploadPhoto employeeId={selectedNom.employee?._id} onClose={() => { setShowPhoto(false); setSelectedNom(null); refresh(); }} />}
        </div>
    );
};

export default Safety;