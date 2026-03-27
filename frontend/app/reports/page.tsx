import { api } from '@/services/api';

async function getData() {
    try {
        const [history, stats] = await Promise.all([
            api.get('/sales'),
            api.get('/report/dashboard')
        ]);
        return { history, stats };
    } catch (err) {
        console.error(err);
        return { history: [], stats: { currentStock: 0, todaySales: 0 } };
    }
}

export default async function ReportsPage() {
    const { history, stats } = await getData();

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Sales Reports</h1>
                <p className="text-gray-500">Analyze your performance and history.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="text-sm font-medium text-gray-500">Total Items Sold</h3>
                    <p className="text-2xl font-bold mt-1 text-blue-600">{history.length} Transactions</p>
                </div>
                <div className="card">
                    <h3 className="text-sm font-medium text-gray-500">Current Inventory Status</h3>
                    <p className="text-2xl font-bold mt-1 text-green-600">{stats.currentStock} Units Left</p>
                </div>
            </div>

            <div className="card overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="font-semibold text-gray-700">Recent Sales History</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs uppercase text-gray-400 font-semibold bg-gray-50">
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Product</th>
                                <th className="px-6 py-3">Quantity</th>
                                <th className="px-6 py-3">Price/Unit</th>
                                <th className="px-6 py-3">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {history.map((sale: any) => (
                                <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {new Date(sale.date).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                        {sale.product?.name || 'Unknown Product'}
                                        <p className="text-[10px] text-gray-400 font-mono">{sale.product?.sku}</p>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{sale.quantity}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">₹{sale.selling_price}</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900">₹{(sale.quantity * sale.selling_price).toFixed(2)}</td>
                                </tr>
                            ))}
                            {history.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-gray-400 italic">
                                        No sales recorded yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
