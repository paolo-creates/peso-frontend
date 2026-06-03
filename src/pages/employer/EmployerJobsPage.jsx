import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, Edit, Trash2, XCircle, Eye, Search, Loader2, Users } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { SkeletonTable } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import jobsService from "../../services/jobsService";
import { useNotif } from "../../context/NotifContext";
import { JOB_STATUS_LABELS, JOB_TYPES } from "../../utils/constants";
import useDebounce from "../../hooks/useDebounce";

export default function EmployerJobsPage() {
  const nav = useNavigate();
  const { addToast } = useNotif();

  const [jobs,        setJobs]       = useState([]);
  const [count,       setCount]      = useState(0);
  const [loading,     setLoading]    = useState(true);
  const [error,       setError]      = useState(null);
  const [processing,  setProcessing] = useState(null);
  const [confirmDel,  setConfirmDel] = useState(null);

  const [searchRaw, setSearchRaw] = useState("");
  const [filter,    setFilter]    = useState("all");
  const search = useDebounce(searchRaw, 400);

  const fetchJobs = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await jobsService.list({
        search: search || undefined,
        status: filter !== "all" ? filter : undefined,
      });
      const list = data?.results || (Array.isArray(data) ? data : []);
      setJobs(list);
      setCount(data?.count || list.length);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load job postings.");
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const handleClose = async (id) => {
    setProcessing(id + "close");
    try {
      await jobsService.close(id);
      setJobs(js => js.map(j => j.id === id ? { ...j, status: "closed" } : j));
      addToast("Job posting closed.", "success");
    } catch { addToast("Could not close posting.", "error"); }
    finally { setProcessing(null); }
  };

  const handleDelete = async (id) => {
    setProcessing(id + "delete");
    try {
      await jobsService.remove(id);
      setJobs(js => js.filter(j => j.id !== id));
      setCount(c => c - 1);
      addToast("Job posting deleted.", "success");
    } catch { addToast("Could not delete posting.", "error"); }
    finally { setProcessing(null); setConfirmDel(null); }
  };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">
            My Job Postings
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {loading ? "Loading…" : `${count} posting${count !== 1 ? "s" : ""} total`}
          </p>
        </div>
        <button onClick={() => nav("/employer/jobs/new")} className="btn-primary flex-shrink-0">
          <PlusCircle size={16}/> Post New Job
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input className="input pl-9" placeholder="Search job postings…"
              value={searchRaw} onChange={e => setSearchRaw(e.target.value)}/>
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {[
              { v:"all",        l:"All"       },
              { v:"active",     l:"Active"    },
              { v:"pending",    l:"Pending"   },
              { v:"closed",     l:"Closed"    },
              { v:"expired",    l:"Expired"   },
            ].map(f => (
              <button key={f.v} onClick={() => setFilter(f.v)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filter === f.v ? "bg-gov-blue text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}>{f.l}</button>
            ))}
          </div>
        </div>
      </div>

      {loading ? <SkeletonTable rows={5}/> : error ? (
        <div className="card text-center py-10 text-red-500 text-sm">{error}</div>
      ) : jobs.length === 0 ? (
        <EmptyState icon="jobs" title="No job postings found"
          desc={filter !== "all" ? "No postings match this filter." : "Post your first job to get started."}
          action={
            <button onClick={() => nav("/employer/jobs/new")} className="btn-primary text-sm py-2">
              <PlusCircle size={14}/> Post a Job
            </button>
          }/>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                <tr>
                  {["Job Title","Type","Dates","Applicants","Status","Actions"].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {jobs.map(job => {
                  const s = JOB_STATUS_LABELS[job.status] || {};
                  return (
                    <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 max-w-[200px] truncate">{job.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{job.location}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs bg-blue-50 dark:bg-blue-900/30 text-gov-blue dark:text-blue-300 px-2 py-1 rounded-full font-semibold whitespace-nowrap">
                          {job.job_type || job.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {job.start_date} →{" "}
                        {job.is_indefinite
                          ? <span className="text-gov-blue font-semibold">Open</span>
                          : job.end_date}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          onClick={() => nav(`/employer/applicants?job=${job.id}`)}
                          className="flex items-center gap-1.5 text-sm font-bold text-gov-blue hover:underline">
                          <Users size={13}/>
                          {job.applicants_count ?? 0}
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${job.is_indefinite ? "badge-indefinite" : s.cls || "badge-pending"}`}>
                          {job.is_indefinite ? "Indefinite" : s.label || job.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => nav(`/jobs/${job.id}`)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-gov-blue transition-colors" title="Preview">
                            <Eye size={14}/>
                          </button>
                          <button onClick={() => nav(`/employer/jobs/${job.id}/edit`)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-gov-blue transition-colors" title="Edit">
                            <Edit size={14}/>
                          </button>
                          {job.status === "active" && (
                            <button onClick={() => handleClose(job.id)}
                              disabled={processing === job.id + "close"}
                              className="p-1.5 rounded-lg hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-slate-400 hover:text-yellow-600 transition-colors" title="Close posting">
                              {processing === job.id + "close"
                                ? <Loader2 size={14} className="animate-spin"/>
                                : <XCircle size={14}/>}
                            </button>
                          )}
                          <button onClick={() => setConfirmDel(job)}
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-gov-red transition-colors" title="Delete">
                            <Trash2 size={14}/>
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

      {/* Delete confirmation modal */}
      {confirmDel && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card w-full max-w-sm animate-slide-up">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-2">Delete Job Posting?</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
              Are you sure you want to delete "<span className="font-semibold">{confirmDel.title}</span>"?
              This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDel(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={() => handleDelete(confirmDel.id)}
                disabled={processing === confirmDel.id + "delete"}
                className="btn-danger flex-1 justify-center">
                {processing === confirmDel.id + "delete"
                  ? <Loader2 size={15} className="animate-spin"/>
                  : <Trash2 size={15}/>}
                {processing === confirmDel.id + "delete" ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
