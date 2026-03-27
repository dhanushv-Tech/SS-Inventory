'use client';

import { useState } from 'react';
import { api } from '@/services/api';

interface FileUploadProps {
    endpoint: string;
    title: string;
    description: React.ReactNode;
    onSuccess?: (data: any) => void;
}

export default function FileUpload({ endpoint, title, description, onSuccess }: FileUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState<{ total: number, success: number, errors: number, errorDetails?: string[] } | null>(null);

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
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
            const response = await fetch(`${baseUrl.replace(/\/$/, '')}${endpoint}`, {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            setResult(data);
            if (onSuccess) onSuccess(data);
            alert('Bulk upload complete!');
        } catch (err) {
            console.error(err);
            alert('Failed to upload file');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="card bg-gray-50 border-gray-100 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
            <div className="text-sm text-gray-600 mb-4">
                {description}
            </div>

            <div className="flex items-center gap-4">
                <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-gray-800 file:text-white
                        hover:file:bg-black"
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
                <div className="mt-4 p-3 bg-white rounded border border-gray-200 text-sm">
                    <p className="font-medium text-gray-900">Upload Summary:</p>
                    <ul className="list-disc list-inside text-gray-700">
                        <li>Total Rows: {result.total}</li>
                        <li>Success: {result.success}</li>
                        <li>Errors: {result.errors}</li>
                    </ul>
                    {result.errorDetails && result.errorDetails.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                            <p className="font-medium text-red-600 mb-1">Errors:</p>
                            <ul className="list-disc list-inside text-red-500 text-xs max-h-32 overflow-y-auto">
                                {result.errorDetails.map((err, i) => (
                                    <li key={i}>{err}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
