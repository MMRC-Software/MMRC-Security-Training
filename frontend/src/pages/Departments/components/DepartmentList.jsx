const DepartmentList = ({ departments, onEdit, onDelete }) => {
    if (!departments.length) return <p className="text-gray-500">No departments yet. Create one!</p>;

    return (
        <div className="bg-white shadow overflow-hidden rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                {departments.map((dept) => (
                    <tr key={dept._id}>
                        <td className="px-6 py-4">{dept.name}</td>
                        <td className="px-6 py-4 space-x-2">
                            <button onClick={() => onEdit(dept)} className="text-blue-600 hover:underline">Edit</button>
                            <button onClick={() => onDelete(dept._id)} className="text-red-600 hover:underline">Delete</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default DepartmentList;