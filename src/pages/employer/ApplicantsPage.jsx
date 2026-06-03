import { useState, useCallback, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Search, Calendar, MessageSquare, ChevronDown, Loader2, Info } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import MatchScore from "../../components/common/MatchScore";
import { SkeletonTable } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import jobsService from "../../services/jobsService";
import { useNotif } from "../../context/NotifContext";
import { STATUS_LABELS } from "../../utils/constants";
import useDebounce from "../../hooks/useDebounce";

const STATUS_OPTIONS = [
  { value:"",                   label:"All Statuses"         },
  { value:"submitted",          label:"Submitted"            },
  { value:"under_review",       label:"Under Review"         },
  { value:"shortlisted",        label:"Shortlisted"          },
  { value:"interview_scheduled",label:"Interview Scheduled"  },
  { value:"hired",              label:"Hired"                },
  { value:"rejected",           label:"Rejected"             },
];

export default function ApplicantsPage() {
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const { addToast } = useNotif();

  const jobIdFromParams = searchParams.get("job") || "";

  const [applicants, setApplicants] = useState([]);
  const [count,      setCount]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  const [searchRaw,  setSearchRaw]  = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jobId,      setJobId]      = useState(jobIdFromParams);
  const [sortBy,     setSortBy]     = useState("-match_score");
  const [selected,   setSelected]   = useState(null);
  const [scheduling, setScheduling] = useState(false);
  const [interview,  setInterview]  = useState({ date_time:"", location:"", notes:"" });

  // Jobs dropdown for filter
  const [myJobs, setMyJobs] = useState([]);

  const search = useDebounce(searchRaw, 400);

  // Load jobs for filter dropdown
  useEffect(() => {
    jobsService.list({ page_size: 50 })
      .then(d => setMyJobs(d?.results || (Array.isArray(d) ? d : [])))
      .catch(() => {});
  }, []);

  const fetchApplicants = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await jobsService.jobApplicants(jobId || undefined, {
        search: search || undefined,
        status: statusFilter || undefined,
        ordering: sortBy,
      });
      const list  = data?.results || (Array.isArray(data) ? data : []);
      setApplicants(list);
      setCount(data?.count || list.length);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load applicants.");
    } finally {
      setLoading(false);
    }
  }, [jobId, search, statusFilter, sortBy]);

  useEffect(() => { fetchApplicants(); }, [fetchApplicants]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await jobsService.updateStatus(appId, newStatus);
      setApplicants(as => as.map(a => a.id === appId ? { ...a, status: newStatus } : a));
      addToast("Status updated.", "success");
    } catch { addToast("Failed to update status.", "error"); }
  };

  const handleScheduleInterview = async () => {
    if (!interview.date_time) { addToast("Please set a date and time.", "error"); return; }
    setScheduling(true);
    try {
      await jobsService.scheduleInterview(selected.id, interview);
      setApplicants(as => as.map(a => a.id === selected.id
        ? { ...a, status: "interview_scheduled", interview_date: interview.date_time }
        : a
      ));
      addToast(`Interview invitation sent to ${selected.applicant_name || selected.name}!`, "success");
      setSelected(null);
      setInterview({ date_time:"", location:"", notes:"" });
    } catch (err) {
      addToast(err.response?.data?.detail || "Failed to schedule interview.", "error");
    } finally {
      setScheduling(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">Applicants</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          {loading ? "Loading…" : `${count} applicant${count !== 1 ? "s" : ""} found`}
          {" · "}Sorted by match score
        </p>
      </div>

      {/* Ranking info banner */}
      <div className="mb-5 p-3.5 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 flex items-start gap-2.5 text-sm">
        <Info size={16} className="text-gov-blue dark:text-blue-300 flex-shrink-0 mt-0.5"/>
        <p className="text-gov-blue dark:text-blue-300 text-xs">
          <span className="font-bold">About match scores:</span> Computed via AI-based skill comparison
          between applicant qualifications and job requirements. All applicants can apply regardless of their score —
          this is a support tool for shortlisting only.
        </p>
      </div>

      {/* Controls */}
      <div className="card mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input className="input pl-9" placeholder="Search applicants by name…"
              value={searchRaw} onChange={e => setSearchRaw(e.target.value)}/>
          </div>
          <select className="input w-auto text-sm" value={jobId} onChange={e => setJobId(e.target.value)}>
            <option value="">All Job Postings</option>
            {myJobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
          <select className="input w-auto text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select className="input w-auto text-sm" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="-match_score">Highest Match</option>
            <option value="match_score">Lowest Match</option>
            <option value="-created_at">Most Recent</option>
            <option value="created_at">Oldest First</option>
          </select>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={5}/>
      ) : error ? (
        <div className="card text-center py-10 text-red-500 text-sm">{error}</div>
      ) : applicants.length === 0 ? (
        <EmptyState icon="users" title="No applicants found"
          desc="Applicants will appear here once they apply to your job postings."/>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  {["Applicant","Job Applied","Match Score","Status","Applied On","Actions"].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {applicants.map((a, i) => {
                  const s = STATUS_LABELS[a.status] || {};
                  const name = a.applicant_name || a.applicant?.full_name || "—";
                  const email = a.applicant_email || a.applicant?.email || "";
                  const jobTitle = a.job_title || a.job?.title || "—";
                  const appliedDate = a.created_at?.slice(0,10) || a.applied_date || "—";

                  return (
                    <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {/* Rank medal for top 3 */}
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${
                            i === 0 ? "bg-yellow-500" : i === 1 ? "bg-slate-400" : i === 2 ? "bg-amber-700" : "bg-gov-blue"
                          }`}>
                            {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : name[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">{name}</p>
                            <p className="text-xs text-slate-400 truncate max-w-[150px]">{email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-[160px] truncate">{jobTitle}</p>
                      </td>
                      <td className="px-5 py-3.5 w-44">
                        {a.match_score != null
                          ? <MatchScore score={a.match_score}/>
                          : <span className="text-xs text-slate-400">—</span>
                        }
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={a.status}
                          onChange={e => handleStatusChange(a.id, e.target.value)}
                          className={`badge ${s.cls || "badge-pending"} cursor-pointer bg-transparent border-0 outline-none focus:outline-none text-xs font-semibold pr-1`}>
                          {Object.entries(STATUS_LABELS).map(([v, meta]) => (
                            <option key={v} value={v} className="text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800">
                              {meta.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {appliedDate}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setSelected(a)}
                            className="btn-primary py-1.5 px-2.5 text-xs whitespace-nowrap">
                            <Calendar size={12}/> Interview
                          </button>
                          <button
                            onClick={() => nav("/chat")}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
                            title="Message applicant">
                            <MessageSquare size={14}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interview Schedule Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-md animate-slide-up">
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-1">Schedule Interview</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Send an interview invitation to{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {selected.applicant_name || selected.name}
              </span>
            </p>

            {selected.match_score != null && (
              <div className="mb-4"><MatchScore score={selected.match_score}/></div>
            )}

            <div className="space-y-3 mb-5">
              <div>
                <label className="label">Date & Time *</label>
                <input type="datetime-local" className="input"
                  value={interview.date_time}
                  onChange={e => setInterview(v => ({ ...v, date_time: e.target.value }))}/>
              </div>
              <div>
                <label className="label">Location / Platform</label>
                <input className="input"
                  placeholder="e.g. Municipal Hall Room 101, or Google Meet link"
                  value={interview.location}
                  onChange={e => setInterview(v => ({ ...v, location: e.target.value }))}/>
              </div>
              <div>
                <label className="label">Notes for Applicant</label>
                <textarea className="input resize-none text-sm" rows={2}
                  placeholder="Optional additional instructions…"
                  value={interview.notes}
                  onChange={e => setInterview(v => ({ ...v, notes: e.target.value }))}/>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setSelected(null); setInterview({ date_time:"", location:"", notes:"" }); }}
                className="btn-secondary flex-1 justify-center">
                Cancel
              </button>
              <button onClick={handleScheduleInterview} disabled={scheduling}
                className="btn-primary flex-1 justify-center">
                {scheduling ? <Loader2 size={15} className="animate-spin"/> : <Calendar size={15}/>}
                {scheduling ? "Sending…" : "Send Invitation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
