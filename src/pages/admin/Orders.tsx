import { useEffect, useState } from "react";

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = () => {
    fetch("/api/admin/orders", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => setOrders(data));
  };

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ status })
    });
    fetchOrders();
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-200 mb-8">Manage Orders</h1>
      
      <div className="bg-[#0B1222] rounded-2xl shadow-sm border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Order ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">User</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Service</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Target</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">#{order.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">{order.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{order.platform} - {order.service}</td>
                  <td className="px-6 py-4 text-sm text-slate-400 max-w-[200px] truncate">{order.target}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-200">${order.price}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                      ${order.status === "Completed" ? "bg-green-900/30 text-green-400" : 
                        order.status === "Processing" ? "bg-blue-900/30 text-blue-400" : 
                        order.status === "Cancelled" ? "bg-red-900/30 text-red-400" : 
                        "bg-amber-900/30 text-amber-400"}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <select
                      className="px-2 py-1 text-sm border border-slate-700 rounded-md bg-[#0F172A] text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
