'use client';

import FileUpload from './FileUpload';

interface SalesImportProps {
    onSuccess?: (data: any) => void;
}

export default function SalesImport({ onSuccess }: SalesImportProps) {
    return (
        <FileUpload
            endpoint="/sales/upload"
            title="Import Sales from Excel"
            description={
                <p>
                    Upload an Excel file with columns: <b>sku, quantity, price</b>.<br />
                    The system will automatically match the SKU to the product and update stock.
                </p>
            }
            onSuccess={onSuccess}
        />
    );
}
