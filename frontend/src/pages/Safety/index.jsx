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
    const [loading, setLoading] = useState(false);

    const fetchNominations = async () => {
        setLoading(true);
        try {
            const data = await safetyService.getAllNominations();
            setNominations(data);
        } catch (error) {
            // handle error
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchNominations(); }, []);

    const refresh = () => fetchNominations();

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-800">Safety – Attendance & Photos</h2>
                    <button
                        onClick={refresh}
                        className="text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1 rounded-md transition"
                    >
                        Refresh
                    </button>
                </div>
                <div className="p-6">
                    <AttendanceList
                        nominations={nominations}
                        loading={loading}
                        onMark={(n) => { setSelectedNom(n); setShowMark(true); }}
                        onUploadPhoto={(n) => { setSelectedNom(n); setShowPhoto(true); }}
                    />
                    {showMark && selectedNom && (
                        <MarkAttendance
                            nomination={selectedNom}
                            onClose={() => { setShowMark(false); setSelectedNom(null); refresh(); }}
                        />
                    )}
                    {showPhoto && selectedNom && (
                        <UploadPhoto
                            employeeId={selectedNom.employee?._id}
                            onClose={() => { setShowPhoto(false); setSelectedNom(null); refresh(); }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default Safety;