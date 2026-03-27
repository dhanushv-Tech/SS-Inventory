'use client';

interface ProductCardProps {
    product: {
        id: number;
        name: string;
        sku: string;
        selling_price: number;
        current_stock: number;
    };
    onAdd: (product: any) => void;
}

export default function ProductCard({ product, onAdd }: ProductCardProps) {
    const isOutOfStock = product.current_stock <= 0;

    return (
        <div
            onClick={() => !isOutOfStock && onAdd(product)}
            className={`card cursor-pointer transition-all hover:shadow-md border-2 ${isOutOfStock ? 'opacity-50 grayscale cursor-not-allowed border-gray-100' : 'hover:border-blue-300 border-transparent'
                }`}
        >
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h4 className="font-bold text-gray-900 line-clamp-1">{product.name}</h4>
                    <span className="text-xs text-gray-500 font-mono">{product.sku}</span>
                </div>
                <span className="bg-blue-50 text-blue-700 text-xs font-bold px-2 py-1 rounded">
                    ₹{product.selling_price}
                </span>
            </div>

            <div className="flex justify-between items-center mt-4">
                <span className={`text-xs font-medium ${product.current_stock < 10 ? 'text-red-600' : 'text-green-600'
                    }`}>
                    Stock: {product.current_stock}
                </span>
                <button
                    disabled={isOutOfStock}
                    className="p-1 px-3 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-700 disabled:bg-gray-400"
                >
                    + Add
                </button>
            </div>
        </div>
    );
}
