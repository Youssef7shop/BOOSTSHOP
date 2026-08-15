import { useEffect, useState } from "react";

export default function AdminServices() {
  const [services, setServices] = useState<any[]>([]);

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

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-200">Manage Services</h1>
        <button className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">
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
    </div>
  );
}
