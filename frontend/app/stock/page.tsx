'use client';

import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import FileUpload from '@/components/FileUpload';

interface StockRow {
    tempId: string;
    productId: string;
    quantity: string;
    price: string;
}

export default function StockPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [rows, setRows] = useState<StockRow[]>([
        { tempId: Math.random().toString(), productId: '', quantity: '', price: '' }
    ]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        api.get('/product').then(setProducts).catch(console.error);
    }, []);

    const addRow = () => {
        setRows([...rows, { tempId: Math.random().toString(), productId: '', quantity: '', price: '' }]);
    };

    const removeRow = (tempId: string) => {
        if (rows.length > 1) {
            setRows(rows.filter(r => r.tempId !== tempId));
        }
    };

    const updateRow = (tempId: string, field: keyof StockRow, value: string) => {
        setRows(rows.map(r => r.tempId === tempId ? { ...r, [field]: value } : r));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validRows = rows.filter(r => r.productId && r.quantity);
        if (validRows.length === 0) return alert('Please add at least one valid item');

        setLoading(true);
        try {
            await api.post('/stock/bulk', validRows.map(r => ({
                productId: parseInt(r.productId),
                quantity: parseInt(r.quantity),
                purchase_price: r.price ? parseFloat(r.price) : undefined,
                type: 'PURCHASE'
            })));
            alert('Stock added successfully!');
            setRows([{ tempId: Math.random().toString(), productId: '', quantity: '', price: '' }]);
            router.refresh();
        } catch (err) {
            alert('Failed to add stock');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Add Inventory</h1>
                <p className="text-gray-500">Update your stock levels in bulk or manually.</p>
            </div>

            <FileUpload
                endpoint="/product/upload"
                title="Bulk Update via Excel"
                description={
                    <p>Upload an Excel file with columns: <b>sku, current_stock, cost_price</b> to sync inventory.</p>
                }
                onSuccess={() => router.refresh()}
            />

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="grid grid-cols-12 bg-yellow-400 text-blue-900 font-bold text-sm tracking-widest py-3 px-4 uppercase">
                        <div className="col-span-6 border-r border-blue-900/10">PRODUCTS</div>
                        <div className="col-span-2 text-center border-r border-blue-900/10">Qty</div>
                        <div className="col-span-3 text-center">PRICE</div>
                        <div className="col-span-1"></div>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {rows.map((row) => (
                            <div key={row.tempId} className="grid grid-cols-12 items-center p-3 gap-2 group hover:bg-gray-50 transition-colors">
                                <div className="col-span-6">
                                    <select
                                        required
                                        className="w-full bg-transparent border-none focus:ring-0 text-gray-900 text-sm font-medium"
                                        value={row.productId}
                                        onChange={(e) => updateRow(row.tempId, 'productId', e.target.value)}
                                    >
                                        <option value="">Choose a product...</option>
                                        {products.map(p => (
                                            <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-span-2">
                                    <input
                                        type="number"
                                        required
                                        placeholder="0"
                                        className="w-full bg-transparent border-none focus:ring-1 focus:ring-blue-100 rounded text-center text-sm"
                                        value={row.quantity}
                                        onChange={(e) => updateRow(row.tempId, 'quantity', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-3">
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        className="w-full bg-transparent border-none focus:ring-1 focus:ring-blue-100 rounded text-center text-sm"
                                        value={row.price}
                                        onChange={(e) => updateRow(row.tempId, 'price', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-1 flex justify-center">
                                    <button
                                        type="button"
                                        onClick={() => removeRow(row.tempId)}
                                        className="text-gray-300 hover:text-red-500 transition-colors"
                                        title="Remove row"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 bg-gray-50 border-t flex justify-between items-center">
                        <button
                            type="button"
                            onClick={addRow}
                            className="text-blue-600 hover:text-blue-700 font-bold text-sm flex items-center gap-2"
                        >
                            + ADD ANOTHER PRODUCT
                        </button>
                        <p className="text-xs text-gray-500 uppercase font-medium">
                            Total Items: {rows.filter(r => r.productId).length}
                        </p>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={loading || products.length === 0}
                        className="btn-success px-12 py-3 shadow-lg shadow-green-100 disabled:opacity-50"
                    >
                        {loading ? 'Saving Entry...' : 'SAVE STOCK ENTRY'}
                    </button>
                </div>
            </form>
        </div>
    );
}
