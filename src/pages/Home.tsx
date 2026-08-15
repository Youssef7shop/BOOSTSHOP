import { Link } from "react-router-dom";
import { CheckCircle2, TrendingUp, ShieldCheck, Zap } from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/services")
      .then((res) => res.json())
      .then((data) => setServices(data))
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero */}
      <section className="text-center pt-16 pb-8 md:pt-24 md:pb-12">
        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-100 tracking-tight mb-6">
          Grow Your Social Media Presence <span className="text-blue-400">Instantly</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto mb-10">
          Professional and reliable social media engagement services to boost your visibility. Fast delivery, secure payments, and 24/7 support.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/register" className="px-8 py-3.5 text-base font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm">
            Get Started Now
          </Link>
          <a href="#services" className="px-8 py-3.5 text-base font-medium rounded-lg text-slate-300 bg-[#0B1222] border border-slate-700 hover:bg-slate-800 transition-colors shadow-sm">
            View Services
          </a>
        </div>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-5xl mx-auto">
        <div className="p-6 bg-[#0B1222] rounded-2xl shadow-sm border border-slate-800">
          <div className="w-12 h-12 bg-blue-900/30 text-blue-400 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-200 mb-2">Fast Delivery</h3>
          <p className="text-slate-400">Orders start processing almost immediately after payment is confirmed.</p>
        </div>
        <div className="p-6 bg-[#0B1222] rounded-2xl shadow-sm border border-slate-800">
          <div className="w-12 h-12 bg-blue-900/30 text-blue-400 rounded-xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-200 mb-2">Secure & Private</h3>
          <p className="text-slate-400">We never ask for your password. Your information is kept strictly confidential.</p>
        </div>
        <div className="p-6 bg-[#0B1222] rounded-2xl shadow-sm border border-slate-800">
          <div className="w-12 h-12 bg-blue-900/30 text-blue-400 rounded-xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-slate-200 mb-2">High Quality</h3>
          <p className="text-slate-400">We provide premium services that help organic growth and engagement.</p>
        </div>
      </section>

      {/* Services Preview */}
      <section id="services" className="pt-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-200 mb-4">Our Services</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">Browse our most popular packages to kickstart your social media journey.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.slice(0, 8).map((srv) => (
            <div key={srv.id} className="bg-[#0B1222] rounded-2xl border border-slate-800 overflow-hidden hover:shadow-md transition-shadow">
              <div className="px-6 py-8 text-center border-b border-slate-800 bg-slate-800/20">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-900/30 text-blue-300 mb-4">
                  {srv.platform}
                </span>
                <h3 className="text-xl font-bold text-slate-200">{srv.name}</h3>
                <div className="mt-4 flex items-baseline justify-center gap-1">
                  <span className="text-3xl font-extrabold text-slate-200">${srv.price}</span>
                  <span className="text-sm text-slate-400 font-medium">/ 1k</span>
                </div>
              </div>
              <div className="px-6 py-6">
                <ul className="space-y-3 mb-6">
                  <li className="flex gap-2 items-start text-sm text-slate-300">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
                    <span>Min: {srv.minQuantity} / Max: {srv.maxQuantity}</span>
                  </li>
                  <li className="flex gap-2 items-start text-sm text-slate-300">
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
                    <span>{srv.description || "High quality delivery"}</span>
                  </li>
                </ul>
                <Link to="/login" className="block w-full py-2.5 px-4 text-center text-sm font-medium rounded-lg text-blue-300 bg-blue-900/30 hover:bg-blue-800/50 transition-colors">
                  Order Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
