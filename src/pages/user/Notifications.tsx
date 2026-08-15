import { useEffect, useState } from "react";

export default function Notifications() {
  const [notifs, setNotifs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/notifications", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => setNotifs(data));
  }, []);

  const markAsRead = async (id: number) => {
    await fetch(`/api/notifications/${id}/read`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    setNotifs(notifs.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-200 mb-8">Notifications</h1>
      <div className="space-y-4">
        {notifs.map(n => (
          <div key={n.id} className={`p-4 rounded-xl border ${n.isRead ? 'bg-[#0B1222] border-slate-800' : 'bg-blue-900/30 border-blue-900/50'} flex justify-between items-center`}>
            <div>
              <h3 className="font-semibold text-slate-200">{n.title}</h3>
              <p className="text-slate-400 mt-1">{n.message}</p>
              <p className="text-xs text-slate-500 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
            </div>
            {!n.isRead && (
              <button onClick={() => markAsRead(n.id)} className="text-sm font-medium text-blue-400 hover:text-blue-300">
                Mark as read
              </button>
            )}
          </div>
        ))}
        {notifs.length === 0 && <p className="text-slate-400 text-center py-10">No notifications.</p>}
      </div>
    </div>
  );
}
