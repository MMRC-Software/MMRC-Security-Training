import { useAuth } from '../../context/AuthContext';
import DownloadExcel from './components/DownloadExcel';
import DownloadZip from './components/DownloadZip';

const Reports = () => {
    const { user } = useAuth();
    const isDeptHead = user?.role === 'dept_head';
    const isNominator = user?.role === 'nominator';

    return (
        <div>
            <h2 className="text-2xl font-bold mb-4">Reports</h2>
            <div className="space-y-4">
                <DownloadExcel />
                <DownloadZip />
            </div>
        </div>
    );
};

export default Reports;