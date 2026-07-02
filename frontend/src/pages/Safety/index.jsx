import { useState, useEffect } from 'react';
import * as safetyService from '../../services/safetyService';
import AttendanceList from './components/AttendanceList';
import UploadPhoto from './components/UploadPhoto';
import { Link } from 'react-router-dom';

const Safety = () => {
    const [nominations, setNominations] = useState([]);
    const [selectedNom, setSelectedNom] = useState(null);
    const [showPhoto, setShowPhoto] = useState(false);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('all');

    const fetchNominations = async () => {
        setLoading(true);
        try {
            const data = await safetyService.getAllNominations();
            setNominations(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchNominations(); }, []);

    const refresh = () => fetchNominations();

    // Group nominations by schedule title
    const groupBySchedule = () => {
        const groups = {};
        nominations.forEach(n => {
            const title = n.schedule?.title || 'Unassigned';
            if (!groups[title]) groups[title] = [];
            groups[title].push(n);
        });
        return groups;
    };

    const scheduleGroups = groupBySchedule();
    const scheduleTitles = Object.keys(scheduleGroups);

    // If no nominations, show empty state
    if (!loading && nominations.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
                    No nominations found.
                </div>
            </div>
        );
    }

    // Determine which nominations to show based on active tab
    const displayedNominations = activeTab === 'all'
        ? nominations
        : scheduleGroups[activeTab] || [];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center flex-wrap gap-2">
                    <h2 className="text-2xl font-bold text-gray-800">Safety Dashboard</h2>
                    {/*<div className="flex space-x-2">
                        <Link
                            to="/safety/attendance"
                            className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm transition"
                        >
                            📝 Mark Attendance
                        </Link>
                        <Link
                            to="/safety/pic-marks"
                            className="inline-flex items-center bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm transition"
                        >
                            🎯 PIC Marks
                        </Link>
                        <button
                            onClick={refresh}
                            className="text-sm bg-gray-50 hover:bg-gray-100 text-gray-700 px-3 py-2 rounded-md transition"
                        >
                            Refresh
                        </button>
                    </div>*/}
                </div>

                <div className="p-6">
                    {/* Tabs */}
                    <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-2">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                                activeTab === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            All ({nominations.length})
                        </button>
                        {scheduleTitles.map(title => (
                            <button
                                key={title}
                                onClick={() => setActiveTab(title)}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition ${
                                    activeTab === title
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {title} ({scheduleGroups[title].length})
                            </button>
                        ))}
                    </div>

                    {/* List */}
                    <AttendanceList
                        nominations={displayedNominations}
                        loading={loading}
                        onUploadPhoto={(n) => { setSelectedNom(n); setShowPhoto(true); }}
                    />
                </div>
            </div>

            {showPhoto && selectedNom && (
                <UploadPhoto
                    employeeId={selectedNom.employee?._id}
                    onClose={() => { setShowPhoto(false); setSelectedNom(null); refresh(); }}
                />
            )}
        </div>
    );
};

export default Safety;