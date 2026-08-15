import { useEffect, useState } from "react";

export default function AdminLogs() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/activity-logs", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    })
      .then(res => res.json())
      .then(data => setLogs(data));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-200 mb-8">System Activity Logs</h1>
      
      <div className="bg-[#0B1222] rounded-2xl shadow-sm border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/30 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Log ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">User ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Event</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Device Context</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">#{log.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-200">{log.userId || "System"}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-400">{log.event}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{log.device}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    No activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
