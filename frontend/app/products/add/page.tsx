'use client';

import { useState } from 'react';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import FileUpload from '@/components/FileUpload';

interface ProductRow {
    tempId: string;
    name: string;
    current_stock: string;
    cost_price: string;
}

export default function AddProductPage() {
    const [rows, setRows] = useState<ProductRow[]>([
        { tempId: Math.random().toString(), name: '', current_stock: '', cost_price: '' }
    ]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const addRow = () => {
        setRows([...rows, { tempId: Math.random().toString(), name: '', current_stock: '', cost_price: '' }]);
    };

    const removeRow = (tempId: string) => {
        if (rows.length > 1) {
            setRows(rows.filter(r => r.tempId !== tempId));
        }
    };

    const updateRow = (tempId: string, field: keyof ProductRow, value: string) => {
        setRows(rows.map(r => r.tempId === tempId ? { ...r, [field]: value } : r));
    };

    // Helper to generate a unique-ish SKU
    const generateSKU = (name: string) => {
        const prefix = name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'GEN');
        const random = Math.floor(1000 + Math.random() * 9000);
        return `${prefix}-${random}`;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validRows = rows.filter(r => r.name && r.cost_price);
        if (validRows.length === 0) return alert('Please fill in at least one product name and cost');

        setLoading(true);
        try {
            const payload = validRows.map(r => ({
                name: r.name,
                sku: generateSKU(r.name), // Auto-generate SKU
                cost_price: parseFloat(r.cost_price),
                selling_price: parseFloat(r.cost_price), // Default selling price to cost price
                current_stock: parseInt(r.current_stock) || 0,
                description: 'Automatically created via bulk entry'
            }));

            const results = await api.post('/product/bulk', payload);
            alert(`Products created! Success: ${results.success}, Errors: ${results.errors}`);
            router.push('/');
        } catch (err) {
            console.error(err);
            alert('Failed to save products');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Add New Products</h1>
                <p className="text-gray-500">Register multiple products or use the bulk upload below.</p>
            </div>

            <FileUpload
                endpoint="/product/upload"
                title="Bulk Product Upload via Excel"
                description={
                    <p>Upload an Excel file with: <b>name, sku, description, cost_price, selling_price, current_stock</b>.</p>
                }
                onSuccess={() => router.push('/')}
            />

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="grid grid-cols-12 bg-yellow-400 text-blue-900 font-bold text-sm tracking-widest py-3 px-4 uppercase">
                        <div className="col-span-6 border-r border-blue-900/10">PRODUCT NAME</div>
                        <div className="col-span-3 text-center border-r border-blue-900/10">CURRENT_STOCK</div>
                        <div className="col-span-2 text-center border-r border-blue-900/10">COST_PRICE</div>
                        <div className="col-span-1"></div>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {rows.map((row) => (
                            <div key={row.tempId} className="grid grid-cols-12 items-center p-3 gap-2 group hover:bg-gray-50 transition-colors">
                                <div className="col-span-6">
                                    <input
                                        required
                                        placeholder="Enter product name..."
                                        className="w-full bg-transparent border-none focus:ring-0 text-gray-900 text-sm font-medium"
                                        value={row.name}
                                        onChange={(e) => updateRow(row.tempId, 'name', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-3">
                                    <input
                                        type="number"
                                        required
                                        placeholder="0"
                                        className="w-full bg-transparent border-none focus:ring-1 focus:ring-blue-100 rounded text-center text-sm"
                                        value={row.current_stock}
                                        onChange={(e) => updateRow(row.tempId, 'current_stock', e.target.value)}
                                    />
                                </div>
                                <div className="col-span-2">
                                    <input
                                        type="number"
                                        required
                                        placeholder="0.00"
                                        className="w-full bg-transparent border-none focus:ring-1 focus:ring-blue-100 rounded text-center text-sm"
                                        value={row.cost_price}
                                        onChange={(e) => updateRow(row.tempId, 'cost_price', e.target.value)}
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
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary px-12 py-4 font-bold shadow-lg shadow-blue-100 disabled:opacity-50"
                    >
                        {loading ? 'Saving Products...' : 'SAVE ALL PRODUCTS'}
                    </button>
                </div>
            </form>
        </div>
    );
}
