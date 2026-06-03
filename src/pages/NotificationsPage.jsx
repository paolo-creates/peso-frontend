import { BriefcaseIcon, Calendar, Megaphone, ArrowRight, Bell, CheckCheck, Loader2, Trash2 } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import { SkeletonCard } from "../components/common/Skeletons";
import EmptyState from "../components/common/EmptyState";
import { useNotif } from "../context/NotifContext";
import { NOTIF_TYPE_META } from "../utils/constants";

export default function NotificationsPage() {
  const { notifs, unread, loading, markRead, markAllRead } = useNotif();

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {loading ? "Loading…" : unread > 0
              ? `${unread} unread notification${unread > 1 ? "s" : ""}`
              : "All caught up!"}
          </p>
        </div>
        {!loading && unread > 0 && (
          <button onClick={markAllRead} className="btn-secondary text-sm py-2">
            <CheckCheck size={15}/> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({length:4}).map((_,i) => <SkeletonCard key={i}/>)}</div>
      ) : notifs.length === 0 ? (
        <div className="card text-center py-16">
          <Bell size={40} className="text-slate-300 dark:text-slate-600 mx-auto mb-3"/>
          <p className="font-bold text-slate-600 dark:text-slate-300">No notifications yet</p>
          <p className="text-sm text-slate-400 mt-1">We'll notify you when something important happens.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map(n => {
            const meta = NOTIF_TYPE_META[n.notification_type || n.type] || NOTIF_TYPE_META.status;
            const isUnread = !n.is_read;
            const title = n.title || n.subject || "";
            const body  = n.body  || n.message || n.content || "";
            const time  = n.created_at
              ? new Date(n.created_at).toLocaleString()
              : n.time || "";

            return (
              <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                className={`card cursor-pointer hover:shadow-md transition-all ${isUnread ? "border-l-4 border-gov-blue" : ""}`}>
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl flex-shrink-0 ${meta.bg}`}>
                    <span className={meta.color}>
                      {n.notification_type === "job_alert" || n.type === "job_alert"    ? <BriefcaseIcon size={17}/>
                       : n.notification_type === "interview" || n.type === "interview"  ? <Calendar size={17}/>
                       : n.notification_type === "announcement"                         ? <Megaphone size={17}/>
                       : <ArrowRight size={17}/>}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-[10px] font-bold uppercase tracking-wide ${meta.color}`}>
                            {meta.label}
                          </span>
                          {isUnread && <span className="w-1.5 h-1.5 bg-gov-blue rounded-full"/>}
                        </div>
                        <h3 className={`font-bold text-sm ${isUnread ? "text-slate-800 dark:text-slate-100" : "text-slate-600 dark:text-slate-300"}`}>
                          {title}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{body}</p>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <span className="text-xs text-slate-400 whitespace-nowrap">{time}</span>
                        {isUnread && <div className="mt-1 w-2 h-2 bg-gov-blue rounded-full ml-auto"/>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
