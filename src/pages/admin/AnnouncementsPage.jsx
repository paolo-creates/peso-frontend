import { useState } from "react";
import { Megaphone, Send, Users, BriefcaseIcon, User, Globe, Clock, CheckCircle, Loader2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { SkeletonCard } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import notificationsService from "../../services/notificationsService";
import useApi from "../../hooks/useApi";
import { useNotif } from "../../context/NotifContext";

const AUDIENCES = [
  { value:"all",       label:"All Users",  icon:<Globe size={15}/>,          desc:"Everyone on the platform"  },
  { value:"applicants",label:"Applicants", icon:<User size={15}/>,           desc:"Job seekers only"           },
  { value:"employers", label:"Employers",  icon:<BriefcaseIcon size={15}/>,  desc:"Employer accounts"          },
  { value:"employees", label:"PESO Staff", icon:<Users size={15}/>,          desc:"PESO employees"             },
];

export default function AnnouncementsPage() {
  const { addToast } = useNotif();
  const { data: history, loading: histLoading, refetch } = useApi(notificationsService.listAnnouncements);

  const [sending, setSending] = useState(false);
  const [sent,    setSent]    = useState(false);
  const [form, setForm] = useState({
    title:"", body:"", audience:"all",
    send_email:true, send_sms:false, send_app:true,
  });
  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    setSending(true);
    try {
      await notificationsService.sendAnnouncement(form);
      setSent(true);
      addToast("Announcement sent successfully!", "success");
      refetch();
      setForm(f => ({ ...f, title:"", body:"" }));
      setTimeout(() => setSent(false), 3000);
    } catch (err) {
      addToast(err.response?.data?.detail || "Failed to send announcement.", "error");
    } finally {
      setSending(false);
    }
  };

  const announcementList = Array.isArray(history) ? history : (history?.results || []);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">Announcements</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Broadcast messages to users, applicants, or employers</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Compose form */}
        <div className="lg:col-span-3">
          <div className="card">
            <div className="flex items-center gap-2 mb-5">
              <div className="p-2 bg-gov-blue/10 rounded-xl">
                <Megaphone size={18} className="text-gov-blue"/>
              </div>
              <h2 className="font-bold text-slate-800 dark:text-slate-100">Compose Announcement</h2>
            </div>

            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input className="input" value={form.title}
                  onChange={e => update("title", e.target.value)}
                  placeholder="e.g. Job Fair 2025 – Open Registration" required/>
              </div>

              <div>
                <label className="label">Message *</label>
                <textarea className="input resize-none" rows={5} value={form.body}
                  onChange={e => update("body", e.target.value)}
                  placeholder="Write your announcement message here…" required
                  maxLength={1000}/>
                <p className="text-xs text-slate-400 mt-1 text-right">{form.body.length} / 1000</p>
              </div>

              {/* Audience */}
              <div>
                <label className="label">Target Audience</label>
                <div className="grid grid-cols-2 gap-2">
                  {AUDIENCES.map(a => (
                    <button key={a.value} type="button" onClick={() => update("audience", a.value)}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border-2 text-left transition-all ${
                        form.audience === a.value
                          ? "border-gov-blue bg-blue-50 dark:bg-blue-900/20"
                          : "border-slate-200 dark:border-slate-600 hover:border-slate-300"
                      }`}>
                      <span className={form.audience === a.value ? "text-gov-blue" : "text-slate-400"}>{a.icon}</span>
                      <div>
                        <p className={`text-xs font-bold ${form.audience === a.value ? "text-gov-blue dark:text-blue-300" : "text-slate-700 dark:text-slate-200"}`}>{a.label}</p>
                        <p className="text-[10px] text-slate-400">{a.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery channels */}
              <div>
                <label className="label">Delivery Channels</label>
                <div className="flex flex-wrap gap-4">
                  {[
                    { key:"send_app",   label:"In-App Notification" },
                    { key:"send_email", label:"Email"               },
                    { key:"send_sms",   label:"SMS"                 },
                  ].map(ch => (
                    <label key={ch.key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded"
                        checked={form[ch.key]}
                        onChange={e => update(ch.key, e.target.checked)}/>
                      <span className="text-sm text-slate-600 dark:text-slate-300">{ch.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button type="submit"
                disabled={sending || !form.title.trim() || !form.body.trim()}
                className="btn-primary w-full justify-center py-3">
                {sent
                  ? <><CheckCircle size={16}/> Sent!</>
                  : sending
                    ? <><Loader2 size={16} className="animate-spin"/> Sending…</>
                    : <><Send size={16}/> Send Announcement</>
                }
              </button>
            </form>
          </div>
        </div>

        {/* History */}
        <div className="lg:col-span-2">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Sent Announcements</h2>
          {histLoading ? (
            <div className="space-y-3">{Array.from({length:3}).map((_,i) => <SkeletonCard key={i}/>)}</div>
          ) : announcementList.length === 0 ? (
            <EmptyState icon="inbox" title="No announcements yet"/>
          ) : (
            <div className="space-y-3">
              {announcementList.map(a => (
                <div key={a.id} className="card hover:shadow-md transition-all">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">{a.title}</h3>
                    <span className="badge badge-active flex-shrink-0">Sent</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">{a.body || a.message}</p>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1"><Globe size={10}/> {a.audience}</span>
                      {a.recipients_count != null && (
                        <span className="flex items-center gap-1"><Users size={10}/> {a.recipients_count}</span>
                      )}
                    </div>
                    <span className="flex items-center gap-1">
                      <Clock size={10}/> {a.created_at?.slice(0,10) || a.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
