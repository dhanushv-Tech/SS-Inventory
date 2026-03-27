import Card from "@/components/Card";
import { api } from "@/services/api";

async function getStats() {
  try {
    return await api.get('/report/dashboard');
  } catch (e: any) {
    console.error("Dashboard Stats Fetch Error:", {
      message: e.message,
      url: '/report/dashboard'
    });
    return { currentStock: 0, todaySales: 0 };
  }
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card
          title="Current Stock"
          value={stats.currentStock}
          subtitle="Total available items"
        />
        <Card
          title="Today's Sales"
          value={stats.todaySales}
          subtitle="Items sold today"
          trend="up"
        />
        <Card
          title="Weekly Revenue"
          value="₹0"
          subtitle="Estimated earnings"
        />
        <Card
          title="Overall Health"
          value="Stable"
          subtitle="Inventory status"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card h-64 flex items-center justify-center text-gray-400 italic">
          Sales Chart Placeholder (Click "Reports" for details)
        </div>
        <div className="card h-64 flex items-center justify-center text-gray-400 italic">
          Recent Activity Placeholder
        </div>
      </div>
    </div>
  );
}
