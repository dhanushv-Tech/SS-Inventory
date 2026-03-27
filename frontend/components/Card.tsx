type Props = {
    title: string;
    value: string | number;
    subtitle?: string;
    trend?: 'up' | 'down';
};

export default function Card({ title, value, subtitle, trend }: Props) {
    return (
        <div className="card">
            <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
            <div className="mt-2 flex items-baseline justify-between">
                <p className="text-3xl font-bold text-gray-900">{value}</p>
                {trend && (
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                        {trend === 'up' ? '↑' : '↓'}
                    </span>
                )}
            </div>
            {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
        </div>
    );
}
