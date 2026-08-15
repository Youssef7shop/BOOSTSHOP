import { useEffect, useState } from "react";
import { X, DollarSign } from "lucide-react";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [amountToLend, setAmountToLend] = useState<string>("");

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

  const handleLendMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !amountToLend) return;

    const currentBalance = parseFloat(selectedUser.balance) || 0;
    const amount = parseFloat(amountToLend) || 0;
    const newBalance = (currentBalance + amount).toFixed(2);

    await fetch(`/api/admin/users/${selectedUser.id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ status: selectedUser.status, balance: newBalance })
    });
    
    setIsModalOpen(false);
    setSelectedUser(null);
    setAmountToLend("");
    fetchUsers();
  };

  const openLendModal = (user: any) => {
    setSelectedUser(user);
    setAmountToLend("");
    setIsModalOpen(true);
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm flex items-center gap-3">
                    {user.role !== "admin" && (
                      <>
                        <select
                          className="px-2 py-1 text-sm border border-slate-700 rounded-md bg-[#0F172A] text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={user.status}
                          onChange={(e) => updateStatus(user.id, e.target.value)}
                        >
                          <option value="active">Active</option>
                          <option value="suspended">Suspended</option>
                        </select>
                        <button
                          onClick={() => openLendModal(user)}
                          className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium transition-colors"
                          title="Lend Money / Add Credit"
                        >
                          <DollarSign className="w-4 h-4" />
                          Lend
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#0B1222] border border-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-200 mb-2">Lend Money</h2>
            <p className="text-sm text-slate-400 mb-6">Add credit to <span className="font-semibold text-slate-200">{selectedUser.username}'s</span> account balance.</p>
            
            <form onSubmit={handleLendMoney} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Amount to Lend ($)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-slate-500">$</span>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 50.00"
                    value={amountToLend}
                    onChange={(e) => setAmountToLend(e.target.value)}
                    className="w-full pl-8 pr-4 py-2 bg-[#0F172A] border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 bg-slate-800 text-slate-300 font-medium rounded-lg hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
