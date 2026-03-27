'use client';

import { useState } from 'react';
import { api } from '@/services/api';

export default function BulkUpload() {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<{ total: number, success: number, errors: number } | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setResult(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            // Use fetch directly for FormData if your api utility doesn't handle it well
            // Assuming api wrapper might need multipart config
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/product/upload`, {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            setResult(data);
            alert('Bulk upload complete!');
        } catch (err) {
            console.error(err);
            alert('Failed to upload file');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="card bg-blue-50 border-blue-100 mb-8">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Bulk Upload Products</h3>
            <p className="text-sm text-blue-700 mb-4">
                Upload an Excel file with columns: <b>name, sku, description, cost_price, selling_price, current_stock</b>.
            </p>

            <div className="flex items-center gap-4">
                <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-blue-600 file:text-white
                        hover:file:bg-blue-700"
                />
                <button
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className="btn-primary whitespace-nowrap disabled:opacity-50"
                >
                    {uploading ? 'Uploading...' : 'Upload Excel'}
                </button>
            </div>

            {result && (
                <div className="mt-4 p-3 bg-white rounded border border-blue-200 text-sm">
                    <p className="font-medium text-blue-900">Upload Summary:</p>
                    <ul className="list-disc list-inside text-blue-800">
                        <li>Total Rows: {result.total}</li>
                        <li>Success: {result.success}</li>
                        <li>Errors: {result.errors}</li>
                    </ul>
                </div>
            )}
        </div>
    );
}
