import { useEffect, useState } from "react";
import { X } from "lucide-react";

export default function AdminServices() {
  const [services, setServices] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newService, setNewService] = useState({
    platform: "Instagram",
    name: "",
    description: "",
    price: "",
    minQuantity: 100,
    maxQuantity: 10000,
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = () => {
    fetch("/api/admin/services", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => setServices(data));
  };

  const toggleStatus = async (service: any) => {
    const newStatus = service.status === "active" ? "disabled" : "active";
    await fetch(`/api/admin/services/${service.id}`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ ...service, status: newStatus })
    });
    fetchServices();
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/services", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify(newService)
    });
    setIsModalOpen(false);
    setNewService({
      platform: "Instagram",
      name: "",
      description: "",
      price: "",
      minQuantity: 100,
      maxQuantity: 10000,
    });
    fetchServices();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-200">Manage Services</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add New Service
        </button>
      </div>
      
      <div className="bg-[#0B1222] rounded-2xl shadow-sm border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Platform</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Service Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Price (/1k)</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Min/Max</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {services.map((srv) => (
                <tr key={srv.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-200 font-medium">{srv.platform}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{srv.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-200">${srv.price}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{srv.minQuantity} - {srv.maxQuantity}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                      ${srv.status === "active" ? "bg-green-900/30 text-green-400" : "bg-slate-800 text-slate-300"}`}>
                      {srv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => toggleStatus(srv)}
                      className={`text-sm font-medium ${srv.status === "active" ? "text-red-400 hover:text-red-300" : "text-green-400 hover:text-green-300"}`}
                    >
                      {srv.status === "active" ? "Disable" : "Enable"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-[#0B1222] border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-200 mb-6">Add New Service</h2>
            
            <form onSubmit={handleCreateService} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Platform</label>
                <select
                  required
                  value={newService.platform}
                  onChange={(e) => setNewService({...newService, platform: e.target.value})}
                  className="w-full px-4 py-2 bg-[#0F172A] border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="TikTok">TikTok</option>
                  <option value="YouTube">YouTube</option>
                  <option value="Twitter">Twitter</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Spotify">Spotify</option>
                  <option value="Telegram">Telegram</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Service Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Real Followers"
                  value={newService.name}
                  onChange={(e) => setNewService({...newService, name: e.target.value})}
                  className="w-full px-4 py-2 bg-[#0F172A] border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Description (Optional)</label>
                <input
                  type="text"
                  placeholder="Service description"
                  value={newService.description}
                  onChange={(e) => setNewService({...newService, description: e.target.value})}
                  className="w-full px-4 py-2 bg-[#0F172A] border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Price per 1000 ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 5.00"
                  value={newService.price}
                  onChange={(e) => setNewService({...newService, price: e.target.value})}
                  className="w-full px-4 py-2 bg-[#0F172A] border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Min Quantity</label>
                  <input
                    type="number"
                    required
                    value={newService.minQuantity}
                    onChange={(e) => setNewService({...newService, minQuantity: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 bg-[#0F172A] border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Max Quantity</label>
                  <input
                    type="number"
                    required
                    value={newService.maxQuantity}
                    onChange={(e) => setNewService({...newService, maxQuantity: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 bg-[#0F172A] border border-slate-700 rounded-lg text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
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
                  Create Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
