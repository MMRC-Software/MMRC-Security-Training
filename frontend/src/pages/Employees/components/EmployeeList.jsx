const EmployeeList = ({ employees, onEdit, onDelete }) => (
    <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {employees.map((emp) => (
                <tr key={emp._id}>
                    <td className="px-6 py-4">{emp.firstName} {emp.lastName}</td>
                    <td className="px-6 py-4">{emp.email}</td>
                    <td className="px-6 py-4">{emp.department?.name || 'N/A'}</td>
                    <td className="px-6 py-4">{emp.jobTitle}</td>
                    <td className="px-6 py-4 space-x-2">
                        <button onClick={() => onEdit(emp)} className="text-blue-600 hover:underline">Edit</button>
                        <button onClick={() => onDelete(emp._id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);
export default EmployeeList;