import { useState } from 'react';
import * as reportService from '../../../services/reportService';

const DownloadZip = () => {
    const [loading, setLoading] = useState(false);

    const handleDownload = async () => {
        setLoading(true);
        try {
            const blob = await reportService.downloadCardsZip();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'cards.zip';
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            alert('Failed to download ZIP file');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-semibold mb-2">Cards ZIP (PDF)</h3>
            <p className="text-sm text-gray-600 mb-3">Download all issued cards as individual PDFs in a ZIP archive.</p>
            <button
                onClick={handleDownload}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
                {loading ? 'Preparing...' : 'Download ZIP'}
            </button>
        </div>
    );
};

export default DownloadZip;