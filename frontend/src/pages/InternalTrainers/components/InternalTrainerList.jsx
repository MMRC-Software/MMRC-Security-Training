const InternalTrainerList = ({ trainers }) => {
    if (!trainers.length) return <p className="text-gray-500">No internal trainers created yet.</p>;

    return (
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
                {trainers.map((t) => (
                    <tr key={t._id}>
                        <td className="px-6 py-4">{t.name}</td>
                        <td className="px-6 py-4">{t.email}</td>
                        <td className="px-6 py-4">{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default InternalTrainerList;