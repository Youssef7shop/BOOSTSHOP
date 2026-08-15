import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Bell, Menu, X, Rocket } from "lucide-react";

export default function Navbar({ socket }: { socket: any }) {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasNewNotifs, setHasNewNotifs] = useState(false);

  useEffect(() => {
    if (socket) {
      socket.on("admin_notification", () => {
        setHasNewNotifs(true);
      });
    }
  }, [socket]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const navLinks = token
    ? role === "admin"
      ? [
          { name: "Dashboard", path: "/admin/dashboard" },
          { name: "Orders", path: "/admin/orders" },
          { name: "Users", path: "/admin/users" },
          { name: "Services", path: "/admin/services" },
        ]
      : [
          { name: "Dashboard", path: "/user/dashboard" },
          { name: "New Order", path: "/user/new-order" },
          { name: "My Orders", path: "/user/orders" },
        ]
    : [
        { name: "Home", path: "/" },
        { name: "Login", path: "/login" },
        { name: "Register", path: "/register" },
      ];

  return (
    <nav className="bg-[#0B1222]/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center gap-2 text-blue-400 font-bold text-xl tracking-tight">
                <Rocket className="w-6 h-6" />
                BoostShop
              </Link>
            </div>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="border-transparent text-slate-400 hover:border-blue-400 hover:text-slate-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            {token && (
              <>
                <Link to={role === "admin" ? "/admin/logs" : "/user/notifications"} className="relative p-1 rounded-full text-slate-400 hover:text-slate-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0B1222] focus:ring-blue-500">
                  <span className="sr-only">View notifications</span>
                  <Bell className="h-6 w-6" />
                  {hasNewNotifs && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-blue-500 ring-2 ring-[#0B1222]" />
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  className="ml-3 inline-flex items-center px-4 py-2 border border-slate-700 text-sm font-medium rounded-md text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Log out
                </button>
              </>
            )}
          </div>
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-slate-400 hover:text-slate-300 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              {mobileMenuOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-800 bg-[#0B1222]">
          <div className="pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="border-transparent text-slate-400 hover:bg-slate-800/50 hover:border-blue-400 hover:text-slate-200 block pl-3 pr-4 py-2 border-l-4 text-base font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            {token && (
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left border-transparent text-slate-400 hover:bg-slate-800/50 hover:border-blue-400 hover:text-slate-200 block pl-3 pr-4 py-2 border-l-4 text-base font-medium"
              >
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
