import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

import Home from "./pages/Home.tsx";
import Login from "./pages/Login.tsx";
import Register from "./pages/Register.tsx";
import UserDashboard from "./pages/user/Dashboard.tsx";
import NewOrder from "./pages/user/NewOrder.tsx";
import Orders from "./pages/user/Orders.tsx";
import Profile from "./pages/user/Profile.tsx";
import Notifications from "./pages/user/Notifications.tsx";
import AdminDashboard from "./pages/admin/Dashboard.tsx";
import AdminOrders from "./pages/admin/Orders.tsx";
import AdminUsers from "./pages/admin/Users.tsx";
import AdminServices from "./pages/admin/Services.tsx";
import AdminLogs from "./pages/admin/Logs.tsx";
import Navbar from "./components/Navbar.tsx";

const ProtectedRoute = ({ children, requireAdmin = false }: any) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) return <Navigate to="/login" replace />;
  if (requireAdmin && role !== "admin") return <Navigate to="/user/dashboard" replace />;
  return children;
};

export default function App() {
  const [socket, setSocket] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role === "admin") {
      const newSocket = io(window.location.origin, {
        auth: { token }
      });
      setSocket(newSocket);
      return () => { newSocket.disconnect(); };
    }
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-[#0F172A] text-slate-200 font-sans">
        <Navbar socket={socket} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* User Routes */}
            <Route path="/user/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
            <Route path="/user/new-order" element={<ProtectedRoute><NewOrder /></ProtectedRoute>} />
            <Route path="/user/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route path="/user/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/user/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={<ProtectedRoute requireAdmin><AdminDashboard socket={socket} /></ProtectedRoute>} />
            <Route path="/admin/orders" element={<ProtectedRoute requireAdmin><AdminOrders /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/services" element={<ProtectedRoute requireAdmin><AdminServices /></ProtectedRoute>} />
            <Route path="/admin/logs" element={<ProtectedRoute requireAdmin><AdminLogs /></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
