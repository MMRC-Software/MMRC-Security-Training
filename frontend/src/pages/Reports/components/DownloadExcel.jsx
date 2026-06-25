import { useState } from 'react';
import * as reportService from '../../../services/reportService';

const DownloadExcel = () => {
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        setLoading(true);
        try {
            const blob = await reportService.downloadAttendanceExcel();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'attendance_report.xlsx';
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            alert('Failed to download Excel file');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-semibold mb-2">Attendance Report (Excel)</h3>
            <p className="text-sm text-gray-600 mb-3">Download detailed attendance report with consolidated, present, and absent sheets.</p>
            <button
                onClick={handleDownload}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
            >
                {loading ? 'Downloading...' : 'Download Excel'}
            </button>
        </div>
    );
};

export default DownloadExcel;