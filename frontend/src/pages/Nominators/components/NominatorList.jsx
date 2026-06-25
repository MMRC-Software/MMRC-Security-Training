const NominatorList = ({ nominators }) => (
    <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created At</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {nominators.map((n) => (
                <tr key={n._id}>
                    <td className="px-6 py-4">{n.name}</td>
                    <td className="px-6 py-4">{n.email}</td>
                    <td className="px-6 py-4">{new Date(n.createdAt).toLocaleDateString()}</td>
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);
export default NominatorList;