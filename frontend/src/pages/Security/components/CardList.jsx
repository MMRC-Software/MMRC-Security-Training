const CardList = ({ cards, onRenew }) => (
    <div className="bg-white shadow overflow-hidden rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issued On</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Validity (months)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
            {cards.map((c) => (
                <tr key={c._id}>
                    <td className="px-6 py-4">{c.name}</td>
                    <td className="px-6 py-4">{c.jobTitle}</td>
                    <td className="px-6 py-4">{new Date(c.issuedOn).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{c.validityMonths}</td>
                    <td className="px-6 py-4">
                        <button onClick={() => onRenew(c)} className="text-blue-600 hover:underline">Renew</button>
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    </div>
);
export default CardList;