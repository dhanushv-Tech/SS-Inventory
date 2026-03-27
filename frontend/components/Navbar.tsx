import Link from 'next/link';

export default function Navbar() {
    return (
        <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    <div className="flex items-center">
                        <Link href="/" className="text-xl font-bold text-blue-600">
                            SS Inventory
                        </Link>
                        <div className="hidden md:ml-10 md:flex md:space-x-8">
                            <Link href="/" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                                Dashboard
                            </Link>
                            <Link href="/products/add" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                                + Product
                            </Link>
                            <Link href="/stock" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                                Stock
                            </Link>
                            <Link href="/sales" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                                Sales
                            </Link>
                            <Link href="/reports" className="text-gray-600 hover:text-blue-600 px-3 py-2 text-sm font-medium">
                                Reports
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}
