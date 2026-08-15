import { useEffect, useState } from "react";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    fetch("/api/admin/users", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => setUsers(data));
  };

  const updateStatus = async (id: number, status: string) => {
    const user = users.find(u => u.id === id);
    await fetch(`/api/admin/users/${id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ status, balance: user.balance })
    });
    fetchUsers();
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-200 mb-8">Manage Users</h1>
      
      <div className="bg-[#0B1222] rounded-2xl shadow-sm border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Username</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Email</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Role</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Balance</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">#{user.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">{user.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 capitalize">{user.role}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-200">${user.balance}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                      ${user.status === "active" ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400"}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {user.role !== "admin" && (
                      <select
                        className="px-2 py-1 text-sm border border-slate-700 rounded-md bg-[#0F172A] text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        value={user.status}
                        onChange={(e) => updateStatus(user.id, e.target.value)}
                      >
                        <option value="active">Active</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    )}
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
