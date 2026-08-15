import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function NewOrder() {
  const navigate = useNavigate();
  const [services, setServices] = useState<any[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [target, setTarget] = useState("");
  const [quantity, setQuantity] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/services")
      .then((res) => res.json())
      .then((data) => {
        setServices(data);
        const uniquePlatforms = Array.from(new Set(data.map((s: any) => s.platform))) as string[];
        setPlatforms(uniquePlatforms);
      });
  }, []);

  const currentServiceObj = services.find((s) => s.id.toString() === selectedService);
  const price = currentServiceObj && quantity ? ((parseFloat(currentServiceObj.price) / 1000) * (quantity as number)).toFixed(2) : "0.00";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          serviceId: selectedService,
          target,
          quantity: Number(quantity),
        }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Order failed");

      navigate("/user/orders");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-200 mb-8">Place New Order</h1>
      
      <div className="bg-[#0B1222] p-8 rounded-2xl shadow-sm border border-slate-800">
        {error && (
          <div className="mb-6 p-3 bg-red-900/30 text-red-400 rounded-lg text-sm font-medium border border-red-900/50">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Platform</label>
            <select
              required
              className="w-full px-4 py-2 border border-slate-700 text-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#0F172A]"
              value={selectedPlatform}
              onChange={(e) => {
                setSelectedPlatform(e.target.value);
                setSelectedService("");
              }}
            >
              <option value="">Select Platform</option>
              {platforms.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Service</label>
            <select
              required
              disabled={!selectedPlatform}
              className="w-full px-4 py-2 border border-slate-700 text-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-[#0F172A] disabled:bg-slate-800/50 disabled:text-slate-500"
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
            >
              <option value="">Select Service</option>
              {services
                .filter((s) => s.platform === selectedPlatform)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} - ${s.price} per 1000
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Target Link / Username</label>
            <input
              type="text"
              required
              placeholder="https://instagram.com/your_profile"
              className="w-full px-4 py-2 bg-[#0F172A] text-slate-200 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Quantity</label>
            <input
              type="number"
              required
              className="w-full px-4 py-2 bg-[#0F172A] text-slate-200 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value ? parseInt(e.target.value) : "")}
            />
            {currentServiceObj && (
              <p className="mt-1 text-sm text-slate-400">
                Min: {currentServiceObj.minQuantity} | Max: {currentServiceObj.maxQuantity}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-medium text-slate-300">Total Price:</span>
              <span className="text-3xl font-bold text-slate-200">${price}</span>
            </div>
            
            <button
              type="submit"
              disabled={loading || !selectedService}
              className="w-full py-3 px-4 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
