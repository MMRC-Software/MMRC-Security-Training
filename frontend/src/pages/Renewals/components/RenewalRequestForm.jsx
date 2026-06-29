import { useState, useMemo } from 'react';
import * as internalTrainerService from '../../../services/internalTrainerService';

const RenewalRequestForm = ({ employees, onSuccess }) => {
    const [selected, setSelected] = useState([]);
    const [validityMonths, setValidityMonths] = useState(12);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredEmployees = useMemo(() => {
        if (!searchTerm.trim()) return employees;
        const term = searchTerm.toLowerCase().trim();
        return employees.filter(emp =>
            `${emp.firstName} ${emp.lastName} ${emp.email}`.toLowerCase().includes(term)
        );
    }, [employees, searchTerm]);

    const toggleSelect = (id) => {
        setSelected(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const selectAll = (e) => {
        if (e.target.checked) {
            setSelected(filteredEmployees.map(emp => emp._id));
        } else {
            setSelected([]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selected.length === 0) {
            alert('Please select at least one employee.');
            return;
        }
        setLoading(true);
        try {
            await internalTrainerService.requestRenewal({
                employeeIds: selected,
                validityMonths
            });
            alert(`Renewal requests sent for ${selected.length} employee(s)!`);
            setSelected([]);
            onSuccess();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to send renewal requests');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center flex-wrap gap-2">
                <h3 className="text-md font-semibold text-gray-700 flex items-center">
                    <span className="mr-2">📋</span> Request Renewal
                    <span className="ml-3 text-sm font-normal text-gray-500 bg-white px-2 py-0.5 rounded-full border border-gray-200">
            {selected.length} selected
          </span>
                </h3>
                <div className="flex items-center gap-3">
                    <input
                        type="text"
                        placeholder="Search employees..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-blue-500 focus:border-blue-500 w-48 sm:w-60"
                    />
                </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5">
                {/* Employee list with checkboxes */}
                <div className="mb-4">
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                        <span>{filteredEmployees.length} employee{filteredEmployees.length !== 1 ? 's' : ''}</span>
                        <label className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                onChange={selectAll}
                                checked={filteredEmployees.length > 0 && selected.length === filteredEmployees.length}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                            <span>Select All</span>
                        </label>
                    </div>

                    <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-md divide-y divide-gray-100">
                        {filteredEmployees.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No employees found</p>
                        ) : (
                            filteredEmployees.map((emp) => (
                                <label
                                    key={emp._id}
                                    className={`flex items-center px-3 py-2 hover:bg-gray-50 transition cursor-pointer ${
                                        selected.includes(emp._id) ? 'bg-blue-50' : ''
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selected.includes(emp._id)}
                                        onChange={() => toggleSelect(emp._id)}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-3"
                                    />
                                    <div className="flex-1 flex items-center justify-between">
                                        <div>
                      <span className="font-medium text-gray-800">
                        {emp.firstName} {emp.lastName}
                      </span>
                                            <span className="text-sm text-gray-500 ml-2">{emp.email}</span>
                                        </div>
                                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      ID: {emp.employeeId || emp._id.slice(-6)}
                    </span>
                                    </div>
                                </label>
                            ))
                        )}
                    </div>
                </div>

                {/* Validity input */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
                    <div className="flex items-center gap-2">
                        <label htmlFor="validity" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                            Validity (months):
                        </label>
                        <input
                            id="validity"
                            type="number"
                            value={validityMonths}
                            onChange={(e) => setValidityMonths(Number(e.target.value))}
                            min="1"
                            className="w-24 border border-gray-300 rounded-md px-3 py-1.5 focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <p className="text-xs text-gray-500">Card will be valid for this many months from issue date.</p>
                </div>

                {/* Submit */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={loading || selected.length === 0}
                        className={`inline-flex items-center px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition ${
                            loading || selected.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Sending...
                            </>
                        ) : (
                            `Request Renewal (${selected.length})`
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RenewalRequestForm;