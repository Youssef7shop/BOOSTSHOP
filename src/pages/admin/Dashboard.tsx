import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, ShoppingBag, DollarSign, Activity } from "lucide-react";

export default function AdminDashboard({ socket }: { socket: any }) {
  const [stats, setStats] = useState<any>(null);

  const fetchStats = () => {
    fetch("/api/admin/dashboard", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => setStats(data));
  };

  useEffect(() => {
    fetchStats();
    if (socket) {
      socket.on("admin_notification", (notif: any) => {
        // Option to toast or just refresh stats
        fetchStats();
      });
    }
  }, [socket]);

  if (!stats) return <div className="text-center py-20 text-slate-400">Loading admin dashboard...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-200 mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-900/30 text-blue-400 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Total Users</p>
              <p className="text-2xl font-bold text-slate-200">{stats.totalUsers}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-900/30 text-green-400 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Total Revenue</p>
              <p className="text-2xl font-bold text-slate-200">${stats.revenue.toFixed(2)}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-900/30 text-amber-400 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Pending Orders</p>
              <p className="text-2xl font-bold text-slate-200">{stats.pendingOrders}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-900/30 text-blue-400 rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Completed Orders</p>
              <p className="text-2xl font-bold text-slate-200">{stats.completedOrders}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-200">Recent Orders</h3>
            <Link to="/admin/orders" className="text-sm font-medium text-blue-400 hover:text-blue-300">View All</Link>
          </div>
          <div className="space-y-4">
            {stats.recentOrders.map((o: any) => (
              <div key={o.id} className="flex justify-between items-center p-3 hover:bg-slate-800/50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-200">Order #{o.id}</p>
                  <p className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleString()}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${o.status === "Pending" ? "bg-amber-900/30 text-amber-400" : "bg-slate-800 text-slate-300"}`}>
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-200">Recent Activity Logs</h3>
            <Link to="/admin/logs" className="text-sm font-medium text-blue-400 hover:text-blue-300">View All</Link>
          </div>
          <div className="space-y-4">
            {stats.recentActivity.map((l: any) => (
              <div key={l.id} className="flex justify-between items-center p-3 hover:bg-slate-800/50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-200">{l.event}</p>
                  <p className="text-xs text-slate-400">User ID: {l.userId || "System"} • {l.device}</p>
                </div>
                <span className="text-xs text-slate-500">{new Date(l.createdAt).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
