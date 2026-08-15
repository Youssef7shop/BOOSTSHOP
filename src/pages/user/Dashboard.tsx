import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Loader, CheckCircle, Clock } from "lucide-react";

export default function UserDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    
    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUser(data))
      .catch(() => {});

    fetch("/api/user/dashboard", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(() => {});
  }, []);

  if (!stats || !user) return <div className="text-center py-20 text-slate-400">Loading...</div>;

  return (
    <div>
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-200">Welcome, {user.username}</h1>
          <p className="text-slate-400 mt-1">Here's an overview of your account.</p>
        </div>
        <div className="bg-[#0B1222] px-5 py-3 rounded-xl shadow-sm border border-slate-800">
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Account Balance</p>
          <p className="text-2xl font-bold text-slate-200">${user.balance}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-800/50 text-slate-300 rounded-xl flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Total Orders</p>
              <p className="text-2xl font-bold text-slate-200">{stats.totalOrders}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-900/30 text-amber-400 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Pending</p>
              <p className="text-2xl font-bold text-slate-200">{stats.pendingOrders}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-900/30 text-blue-400 rounded-xl flex items-center justify-center">
              <Loader className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Processing</p>
              <p className="text-2xl font-bold text-slate-200">{stats.processingOrders}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#0B1222] p-6 rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-900/30 text-green-400 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-400">Completed</p>
              <p className="text-2xl font-bold text-slate-200">{stats.completedOrders}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#0B1222] p-8 rounded-2xl shadow-sm border border-slate-800 text-center">
        <h3 className="text-xl font-bold text-slate-200 mb-2">Ready to boost your profile?</h3>
        <p className="text-slate-400 mb-6">Create a new order and watch your social media grow.</p>
        <Link to="/user/new-order" className="inline-flex px-6 py-3 text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors">
          Place New Order
        </Link>
      </div>
    </div>
  );
}
