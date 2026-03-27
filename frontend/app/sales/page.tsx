'use client';

import { useState, useEffect, useMemo } from 'react';
import { api } from '@/services/api';
import { useRouter } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import SalesImport from '@/components/SalesImport';

interface CartItem {
    id: number;
    name: string;
    sku: string;
    price: number;
    quantity: number;
    stock: number;
}

export default function SalesPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        api.get('/product').then(setProducts).catch(console.error);
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.sku.toLowerCase().includes(search.toLowerCase())
        );
    }, [products, search]);

    const addToCart = (product: any) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                if (existing.quantity >= product.current_stock) {
                    alert('Cannot add more than available stock!');
                    return prev;
                }
                return prev.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prev, {
                id: product.id,
                name: product.name,
                sku: product.sku,
                price: product.selling_price,
                quantity: 1,
                stock: product.current_stock
            }];
        });
    };

    const updateQuantity = (id: number, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = item.quantity + delta;
                if (newQty > item.stock) {
                    alert('Cannot exceed available stock!');
                    return item;
                }
                return newQty > 0 ? { ...item, quantity: newQty } : item;
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const removeFromCart = (id: number) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleSubmit = async () => {
        if (cart.length === 0) return;
        setLoading(true);
        try {
            await api.post('/sales/bulk', cart.map(item => ({
                productId: item.id,
                quantity: item.quantity,
                price: item.price
            })));
            alert('Sale completed successfully!');
            setCart([]);
            // Refresh products to get updated stock
            const updated = await api.get('/product');
            setProducts(updated);
            router.refresh();
        } catch (err) {
            alert('Failed to complete sale');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-140px)]">
            {/* Catalog Section */}
            <div className="flex-1 space-y-4 overflow-hidden flex flex-col">
                <SalesImport onSuccess={() => {
                    api.get('/product').then(setProducts).catch(console.error);
                    router.refresh();
                }} />

                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-900">Catalogue</h1>
                    <div className="relative w-64">
                        <input
                            type="text"
                            placeholder="Search SKU or Name..."
                            className="input-field pl-10"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-4">
                    {filteredProducts.map(p => (
                        <ProductCard key={p.id} product={p} onAdd={addToCart} />
                    ))}
                    {filteredProducts.length === 0 && (
                        <p className="col-span-full text-center py-12 text-gray-500 italic">No products matched your search.</p>
                    )}
                </div>
            </div>

            {/* Cart Section */}
            <div className="w-full lg:w-96 flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 bg-yellow-400 border-b border-blue-900/10">
                    <h2 className="text-sm font-bold text-blue-900 uppercase tracking-widest">Active Sale</h2>
                    <p className="text-[10px] font-bold text-blue-800">ITEMS IN LIST: {cart.length}</p>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.map(item => (
                        <div key={item.id} className="flex justify-between items-center p-2 rounded-lg bg-gray-50 group">
                            <div className="flex-1">
                                <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.name}</h4>
                                <p className="text-xs text-gray-500">₹{item.price} / unit</p>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex items-center bg-white rounded-lg border px-1">
                                    <button
                                        onClick={() => updateQuantity(item.id, -1)}
                                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-blue-600 font-bold"
                                    >-</button>
                                    <span className="w-8 h-8 flex items-center justify-center text-sm font-bold">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.id, 1)}
                                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-blue-600 font-bold"
                                    >+</button>
                                </div>
                                <button
                                    onClick={() => removeFromCart(item.id)}
                                    className="text-gray-400 hover:text-red-600 transition-colors"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}
                    {cart.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                            <span className="text-4xl mb-4">🛒</span>
                            <p className="text-sm italic">Your cart is empty.<br />Add products from the catalogue.</p>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-gray-50 border-t space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-600">Total Amount</span>
                        <span className="text-2xl font-bold text-blue-600">₹{total.toFixed(2)}</span>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={loading || cart.length === 0}
                        className="btn-primary w-full py-4 text-lg shadow-lg shadow-blue-100 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <span className="animate-spin">⏳</span> Processing...
                            </>
                        ) : (
                            <>
                                Complete Sale <span className="text-xl">→</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
