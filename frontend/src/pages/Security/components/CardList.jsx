const CardList = ({ cards, onRenew }) => {
    if (!cards.length) {
        return <p className="text-gray-500 text-center py-4">No cards available.</p>;
    }

    const isExpired = (issuedOn, validityMonths) => {
        const expiry = new Date(issuedOn);
        expiry.setMonth(expiry.getMonth() + validityMonths);
        return expiry < new Date();
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issued On</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Validity</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {cards.map((c) => (
                        <tr key={c._id} className="hover:bg-gray-50 transition">
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{c.name}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{c.jobTitle || '—'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                {new Date(c.issuedOn).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{c.validityMonths} months</td>
                            <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      isExpired(c.issuedOn, c.validityMonths)
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                  }`}>
                    {isExpired(c.issuedOn, c.validityMonths) ? 'Expired' : 'Active'}
                  </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                                <button
                                    onClick={() => onRenew(c)}
                                    className="text-blue-600 hover:text-blue-900 hover:underline transition flex items-center"
                                >
                                    🔄 Renew
                                </button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CardList;