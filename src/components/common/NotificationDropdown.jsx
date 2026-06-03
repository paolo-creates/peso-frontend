import { useState, useRef, useEffect } from "react";
import { Bell, BriefcaseIcon, Calendar, Megaphone, ArrowRight } from "lucide-react";
import { useNotif } from "../../context/NotifContext";
import { useNavigate } from "react-router-dom";

const TYPE_ICONS = {
  job_alert:    <BriefcaseIcon size={16} className="text-blue-500" />,
  interview:    <Calendar      size={16} className="text-emerald-500" />,
  announcement: <Megaphone     size={16} className="text-yellow-500" />,
  status:       <ArrowRight    size={16} className="text-purple-500" />,
};

export default function NotificationDropdown() {
  const { notifs, unread, markRead, markAllRead } = useNotif();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o=>!o)} className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all">
        <Bell size={18} className="text-slate-600 dark:text-slate-300" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-gov-red text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 card shadow-xl z-50 p-0 overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
            <h3 className="font-bold text-sm">Notifications</h3>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs text-gov-blue hover:underline">Mark all read</button>
            )}
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-700">
            {notifs.slice(0,5).map(n => (
              <div key={n.id} onClick={() => markRead(n.id)}
                className={`px-4 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 ${!n.read ? "bg-blue-50/50 dark:bg-blue-900/10" : ""}`}>
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 p-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg flex-shrink-0">
                    {TYPE_ICONS[n.type]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-xs truncate">{n.title}</p>
                      {!n.read && <span className="w-1.5 h-1.5 bg-gov-blue rounded-full flex-shrink-0"/>}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.body}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{n.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-700">
            <button onClick={() => { nav("/notifications"); setOpen(false); }}
              className="text-xs text-gov-blue hover:underline font-semibold w-full text-center">
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
