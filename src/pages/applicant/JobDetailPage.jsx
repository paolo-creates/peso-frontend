import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapPin, Calendar, Banknote, Users, Briefcase, ArrowLeft, Send, Bookmark, BookmarkCheck, CheckCircle, AlertCircle, Clock } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import MatchScore from "../../components/common/MatchScore";
import { SkeletonCard } from "../../components/common/Skeletons";
import jobsService from "../../services/jobsService";
import { useAuth } from "../../context/AuthContext";
import { useNotif } from "../../context/NotifContext";
import { JOB_STATUS_LABELS } from "../../utils/constants";

export default function JobDetailPage() {
  const { id }  = useParams();
  const nav     = useNavigate();
  const { user }     = useAuth();
  const { addToast } = useNotif();

  const [job,       setJob]       = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [applied,   setApplied]   = useState(false);
  const [applying,  setApplying]  = useState(false);
  const [saved,     setSaved]     = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError(null);
    jobsService.detail(id)
      .then(data => { if (!cancelled) { setJob(data); setApplied(data.already_applied || false); setSaved(data.is_saved || false); } })
      .catch(err  => { if (!cancelled) setError(err.response?.data?.detail || "Failed to load job."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await jobsService.apply({ job: job.id });
      setApplied(true);
      setShowModal(false);
      addToast("Application submitted successfully!", "success");
    } catch (err) {
      addToast(err.response?.data?.detail || "Failed to submit application.", "error");
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (saved) { await jobsService.unsaveJob(job.id); setSaved(false); addToast("Job removed from saved.", "info"); }
      else        { await jobsService.saveJob(job.id);   setSaved(true);  addToast("Job saved!", "success"); }
    } catch { addToast("Could not update saved jobs.", "error"); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <DashboardLayout>
      <button onClick={() => nav(-1)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-gov-blue mb-5">
        <ArrowLeft size={16}/> Back
      </button>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <SkeletonCard/><SkeletonCard/><SkeletonCard/>
        </div>
        <div className="space-y-4"><SkeletonCard/><SkeletonCard/></div>
      </div>
    </DashboardLayout>
  );

  if (error) return (
    <DashboardLayout>
      <button onClick={() => nav(-1)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-gov-blue mb-5">
        <ArrowLeft size={16}/> Back
      </button>
      <div className="card text-center py-12 text-red-500">{error}</div>
    </DashboardLayout>
  );

  const statusInfo = JOB_STATUS_LABELS[job.status] || {};

  return (
    <DashboardLayout>
      <button onClick={() => nav(-1)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-gov-blue transition-colors mb-5">
        <ArrowLeft size={16}/> Back to Jobs
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="font-display text-xl font-black text-slate-800 dark:text-slate-100">{job.title}</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">{job.company || job.employer_name}</p>
              </div>
              <span className={`badge ${statusInfo.cls || "badge-pending"} flex-shrink-0`}>
                {job.is_indefinite ? "Indefinite" : statusInfo.label}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon:<MapPin    size={14} className="text-gov-red"/>,    label:job.location   || "—" },
                { icon:<Briefcase size={14} className="text-blue-400"/>,   label:job.job_type   || job.type || "—" },
                { icon:<Banknote  size={14} className="text-emerald-500"/>,label:job.salary     || "Negotiable" },
                { icon:<Users     size={14} className="text-purple-400"/>, label:`${job.applicants_count ?? job.applicants ?? 0} Applied` },
              ].map(d => (
                <div key={d.label}
                  className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700/50 rounded-xl px-3 py-2">
                  {d.icon}
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">{d.label}</span>
                </div>
              ))}
            </div>

            {user?.role === "applicant" && job.match_score != null && (
              <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/40 rounded-xl">
                <MatchScore score={job.match_score}/>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Match scores are for reference only. You can apply regardless of your score.
                </p>
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-3">Job Description</h2>
            <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {job.description}
            </div>
          </div>

          {job.qualifications && (
            <div className="card">
              <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-3">Qualifications & Requirements</h2>
              <ul className="space-y-2">
                {job.qualifications.split(/[,\n]/).filter(Boolean).map((q, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <CheckCircle size={14} className="text-emerald-500 mt-0.5 flex-shrink-0"/>
                    {q.trim()}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {user?.role === "applicant" && (
            <div className="card text-center">
              {applied ? (
                <div className="py-4">
                  <CheckCircle size={40} className="text-emerald-500 mx-auto mb-3"/>
                  <p className="font-bold text-slate-800 dark:text-slate-100">Application Submitted!</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    We'll notify you of updates.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                    Ready to apply for this position?
                  </p>
                  <button
                    onClick={() => setShowModal(true)}
                    disabled={job.status !== "active"}
                    className="btn-primary w-full justify-center mb-2">
                    <Send size={16}/>
                    {job.status === "active" ? "Apply Now" : "Applications Closed"}
                  </button>
                  <button onClick={handleSave} disabled={saving}
                    className="btn-secondary w-full justify-center text-sm py-2">
                    {saved ? <BookmarkCheck size={16} className="text-gov-blue"/> : <Bookmark size={16}/>}
                    {saved ? "Saved" : "Save Job"}
                  </button>
                </>
              )}
            </div>
          )}

          <div className="card">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-3">Job Details</h3>
            <dl className="space-y-3 text-sm">
              {[
                { label:"Start Date", value:job.start_date || "—" },
                { label:"End Date",   value:job.is_indefinite ? "Open until filled" : (job.end_date || "—") },
                { label:"Type",       value:job.job_type || job.type || "—" },
                { label:"Salary",     value:job.salary || "Negotiable" },
                { label:"Posted",     value:job.created_at?.slice(0,10) || "—" },
              ].map(d => (
                <div key={d.label} className="flex justify-between items-start gap-2">
                  <dt className="text-slate-500 dark:text-slate-400">{d.label}</dt>
                  <dd className="font-semibold text-slate-700 dark:text-slate-200 text-right">{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {job.status === "active" && (
            <div className="card border-l-4 border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20">
              <div className="flex items-start gap-2">
                <Clock size={15} className="text-yellow-600 dark:text-yellow-400 mt-0.5"/>
                <p className="text-xs text-yellow-700 dark:text-yellow-300">
                  <span className="font-bold">Actively Hiring</span> — Submit your application today.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Apply modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="card w-full max-w-md animate-slide-up">
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-2">Confirm Application</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              You're applying for{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{job.title}</span>{" "}
              at <span className="font-semibold">{job.company || job.employer_name}</span>.
            </p>
            {job.match_score != null && (
              <div className="mb-4"><MatchScore score={job.match_score}/></div>
            )}
            <p className="text-xs text-slate-400 mb-5">
              Your profile and resume will be shared with the employer.
              Match scores are for reference only — you can always apply regardless of your score.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleApply} disabled={applying} className="btn-primary flex-1 justify-center">
                {applying ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Send size={16}/>}
                {applying ? "Submitting…" : "Submit Application"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
