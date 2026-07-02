import { useState, useEffect } from 'react';
import * as safetyService from '../../services/safetyService';
import { FaSync, FaGraduationCap, FaSave, FaUndo } from 'react-icons/fa';

const PICMarksPage = () => {
    const [nominations, setNominations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    // Core state holding the working changes: { [nominationId]: inputStringValue }
    const [localMarks, setLocalMarks] = useState({});

    const fetchNominations = async () => {
        setLoading(true);
        setError('');
        try {
            const data = await safetyService.getAllNominations();
            const presentPIC = data.filter(n =>
                n.trainingType === 'PIC' && n.attendanceStatus === 'present'
            );
            setNominations(presentPIC);

            // Initialize local input values with existing DB marks
            const initialInputs = {};
            presentPIC.forEach(n => {
                initialInputs[n._id] = n.marks !== undefined && n.marks !== null ? String(n.marks) : '';
            });
            setLocalMarks(initialInputs);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch PIC candidate lists');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNominations();
    }, []);

    // Grouping computation structures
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
    const displayedNominations = activeTab === 'all'
        ? nominations
        : scheduleGroups[activeTab] || [];

    // Track input variations inside row changes
    const handleInputChange = (id, value) => {
        setLocalMarks(prev => ({ ...prev, [id]: value }));
        if (error) setError('');
        if (successMsg) setSuccessMsg('');
    };

    // Calculate total mutated items that differ from the network payload values
    const getDirtyCount = () => {
        return displayedNominations.filter(n => {
            const currentInput = localMarks[n._id];
            const originalValue = n.marks !== undefined && n.marks !== null ? String(n.marks) : '';
            return currentInput !== originalValue;
        }).length;
    };

    // Submit altered marks collection in a single batch array
    const handleBatchSave = async () => {
        setError('');
        setSuccessMsg('');

        const payloadData = [];
        let validationFailed = false;

        // Validate changes before firing network request
        for (const nom of displayedNominations) {
            const rawVal = localMarks[nom._id];
            const originalValue = nom.marks !== undefined && nom.marks !== null ? String(nom.marks) : '';

            // Skip rows that haven't been edited
            if (rawVal === originalValue) continue;

            if (rawVal === '') continue; // Skip blank inputs or treat as unentered

            const num = Number(rawVal);
            const totalMarks = nom.schedule?.picTotalMarks ?? 100;

            if (isNaN(num) || num < 0 || num > totalMarks) {
                setError(`Validation Error: Please check scores. Marks must be between 0 and ${totalMarks} (Found invalid entry for ${nom.employee?.firstName}).`);
                validationFailed = true;
                break;
            }

            payloadData.push({ id: nom._id, marks: num });
        }

        if (validationFailed) return;
        if (payloadData.length === 0) {
            setError('No modifications were detected to save.');
            return;
        }

        setSubmitLoading(true);
        try {
            await safetyService.enterPICMarks('batch', { marksData: payloadData });
            setSuccessMsg(`Successfully saved marks for ${payloadData.length} records simultaneously!`);
            await fetchNominations(); // Refresh background data
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to complete batch update operation');
        } finally {
            setSubmitLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    const dirtyCount = getDirtyCount();

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

                {/* Header view header bar */}
                <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center flex-wrap gap-4 bg-gray-50/50">
                    <div className="flex items-center">
                        <div className="p-2.5 bg-purple-100 rounded-lg text-purple-600 mr-3">
                            <FaGraduationCap className="text-xl" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">PIC Marks Entry Dashboard</h2>
                            <p className="text-xs text-gray-500 mt-0.5">Enter marks inline across batches and save everything at once.</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={fetchNominations}
                            disabled={submitLoading}
                            className="inline-flex items-center text-sm font-medium bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg border border-gray-300 shadow-sm transition"
                        >
                            <FaSync className="mr-2 text-gray-400" /> Refresh
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="mb-4 p-4 bg-rose-50 border-l-4 border-rose-500 text-rose-700 text-sm rounded-r-lg">
                            {error}
                        </div>
                    )}
                    {successMsg && (
                        <div className="mb-4 p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-700 text-sm rounded-r-lg">
                            {successMsg}
                        </div>
                    )}

                    {nominations.length === 0 ? (
                        <div className="text-gray-500 text-center py-12 border border-dashed border-gray-200 rounded-xl">
                            <p className="text-lg font-medium text-gray-700">No candidates available</p>
                            <p className="text-sm mt-1">There are no present PIC candidates requiring marks entry right now.</p>
                        </div>
                    ) : (
                        <>
                            {/* Horizontal Cohort Tabs */}
                            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-3">
                                <button
                                    onClick={() => setActiveTab('all')}
                                    className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                                        activeTab === 'all' ? 'bg-purple-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    All Active ({nominations.length})
                                </button>
                                {scheduleTitles.map(title => (
                                    <button
                                        key={title}
                                        onClick={() => setActiveTab(title)}
                                        className={`px-4 py-2 text-sm font-medium rounded-lg transition ${
                                            activeTab === title ? 'bg-purple-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        }`}
                                    >
                                        {title} ({scheduleGroups[title].length})
                                    </button>
                                ))}
                            </div>

                            {/* Floating Batch Save Panel */}
                            <div className={`p-4 mb-4 rounded-xl border flex items-center justify-between flex-wrap gap-3 transition-all ${
                                dirtyCount > 0 ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-200 opacity-70'
                            }`}>
                                <div className="text-sm text-gray-700">
                                    Unsaved modifications detected: <span className="font-bold text-purple-700 text-base">{dirtyCount}</span> records edited.
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleBatchSave}
                                        disabled={dirtyCount === 0 || submitLoading}
                                        className="inline-flex items-center bg-purple-600 hover:bg-purple-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-medium px-5 py-2 rounded-lg text-sm transition shadow-sm"
                                    >
                                        <FaSave className="mr-2" /> {submitLoading ? 'Saving changes...' : 'Save All Marks'}
                                    </button>
                                </div>
                            </div>

                            {/* Excel-style Form Grid Table */}
                            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50/80">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Schedule Title</th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider w-48">Score Input</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Live Preview Status</th>
                                    </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                    {displayedNominations.map((nom) => {
                                        const totalMarks = nom.schedule?.picTotalMarks ?? 100;
                                        const passingMarks = nom.schedule?.picPassingMarks ?? 40;
                                        const inputValue = localMarks[nom._id] ?? '';

                                        // Dynamic badge evaluation computation logic on-the-fly
                                        let badge = <span className="text-gray-400 text-sm">No Input Data</span>;
                                        if (inputValue !== '') {
                                            const numericScore = Number(inputValue);
                                            if (isNaN(numericScore) || numericScore < 0 || numericScore > totalMarks) {
                                                badge = <span className="text-rose-600 font-bold text-xs bg-rose-50 px-2 py-1 border border-rose-200 rounded">Invalid score range</span>;
                                            } else if (numericScore >= passingMarks) {
                                                badge = <span className="text-emerald-700 font-semibold text-xs bg-emerald-50 px-2.5 py-1 border border-emerald-200 rounded-md">Will Pass (≥{passingMarks})</span>;
                                            } else {
                                                badge = <span className="text-amber-700 font-semibold text-xs bg-amber-50 px-2.5 py-1 border border-amber-200 rounded-md">Will Fail (&lt;{passingMarks})</span>;
                                            }
                                        } else if (nom.marks !== undefined) {
                                            badge = nom.isPassed ? <span className="text-emerald-600 text-xs">Passed log saved</span> : <span className="text-rose-500 text-xs">Failed log saved</span>;
                                        }

                                        return (
                                            <tr key={nom._id} className="hover:bg-gray-50/50 transition">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                                                    {nom.employee?.firstName} {nom.employee?.lastName}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                                                    {nom.schedule?.title || '—'}
                                                </td>
                                                {/* Directly exposed inline cell form input box */}
                                                <td className="px-6 py-3 whitespace-nowrap text-center">
                                                    <div className="inline-flex items-center gap-2">
                                                        <input
                                                            type="number"
                                                            value={inputValue}
                                                            onChange={(e) => handleInputChange(nom._id, e.target.value)}
                                                            min="0"
                                                            max={totalMarks}
                                                            placeholder="Score"
                                                            className="w-24 px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-center shadow-sm font-semibold focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                                                        />
                                                        <span className="text-xs text-gray-400 font-medium">/ {totalMarks}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {badge}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PICMarksPage;