import { useState } from "react";
import { CheckCircle, XCircle, Eye, ShieldCheck, BriefcaseIcon, Clock, Loader2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { SkeletonCard } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import useApi from "../../hooks/useApi";
import userService from "../../services/userService";
import jobsService from "../../services/jobsService";
import { useNotif } from "../../context/NotifContext";

export default function ApprovalsPage() {
  const { addToast } = useNotif();
  const [tab,        setTab]        = useState("employers");
  const [processing, setProcessing] = useState(null);

  const {
    data: empData,
    loading: empLoading,
    refetch: refetchEmp,
  } = useApi(userService.listUsers, { status: "pending", role: "employer" });

  const {
    data: jobData,
    loading: jobLoading,
    refetch: refetchJobs,
  } = useApi(jobsService.list, { status: "pending" });

  const employers   = empData?.results || (Array.isArray(empData) ? empData : []);
  const pendingJobs = jobData?.results || (Array.isArray(jobData) ? jobData : []);

  const handleEmployer = async (id, action) => {
    setProcessing(id + action);
    try {
      if (action === "approve") await userService.approveEmployer(id);
      else                       await userService.rejectEmployer(id);
      addToast(
        action === "approve" ? "Employer account approved!" : "Employer account rejected.",
        action === "approve" ? "success" : "info"
      );
      refetchEmp();
    } catch (err) {
      addToast(err.response?.data?.detail || "Action failed.", "error");
    } finally {
      setProcessing(null);
    }
  };

  const handleJob = async (id, action) => {
    setProcessing(id + action);
    try {
      if (action === "approve") await jobsService.approve(id);
      else                       await jobsService.reject(id);
      addToast(
        action === "approve" ? "Job posting approved and published!" : "Job posting rejected.",
        action === "approve" ? "success" : "info"
      );
      refetchJobs();
    } catch (err) {
      addToast(err.response?.data?.detail || "Action failed.", "error");
    } finally {
      setProcessing(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">Approvals</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Review and approve pending employer accounts and job postings
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit mb-6">
        {[
          { key:"employers", label:"Employer Accounts", count: employers.length, icon:<ShieldCheck size={14}/> },
          { key:"jobs",      label:"Job Postings",      count: pendingJobs.length, icon:<BriefcaseIcon size={14}/> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === t.key
                ? "bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            }`}>
            {t.icon}
            {t.label}
            {!empLoading && !jobLoading && t.count > 0 && (
              <span className="bg-gov-red text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Employer approvals ── */}
      {tab === "employers" && (
        <div>
          {empLoading ? (
            <div className="space-y-3">{Array.from({length:3}).map((_,i) => <SkeletonCard key={i}/>)}</div>
          ) : employers.length === 0 ? (
            <div className="card text-center py-12">
              <CheckCircle size={40} className="text-emerald-400 mx-auto mb-3"/>
              <p className="font-bold text-slate-600 dark:text-slate-300">All caught up!</p>
              <p className="text-sm text-slate-400 mt-1">No pending employer accounts to review.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {employers.map(emp => {
                const name = emp.company_name || `${emp.first_name || ""} ${emp.last_name || ""}`.trim() || "Unknown";
                return (
                  <div key={emp.id} className="card">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-black text-lg flex-shrink-0">
                          {name[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <h3 className="font-bold text-slate-800 dark:text-slate-100">{name}</h3>
                            {emp.business_type && (
                              <span className="badge badge-pending">{emp.business_type}</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                            <span>{emp.email}</span>
                            {emp.phone && <span>{emp.phone}</span>}
                            <span className="flex items-center gap-1">
                              <Clock size={11}/> Registered {emp.date_joined?.slice(0,10) || emp.created_at?.slice(0,10) || "—"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleEmployer(emp.id, "reject")}
                          disabled={!!processing}
                          className="p-2 rounded-xl bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-gov-red transition-colors">
                          {processing === emp.id + "reject"
                            ? <Loader2 size={15} className="animate-spin"/>
                            : <XCircle size={15}/>}
                        </button>
                        <button
                          onClick={() => handleEmployer(emp.id, "approve")}
                          disabled={!!processing}
                          className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 text-emerald-600 transition-colors">
                          {processing === emp.id + "approve"
                            ? <Loader2 size={15} className="animate-spin"/>
                            : <CheckCircle size={15}/>}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── Job approvals ── */}
      {tab === "jobs" && (
        <div>
          {jobLoading ? (
            <div className="space-y-3">{Array.from({length:3}).map((_,i) => <SkeletonCard key={i}/>)}</div>
          ) : pendingJobs.length === 0 ? (
            <div className="card text-center py-12">
              <CheckCircle size={40} className="text-emerald-400 mx-auto mb-3"/>
              <p className="font-bold text-slate-600 dark:text-slate-300">All caught up!</p>
              <p className="text-sm text-slate-400 mt-1">No pending job postings to review.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingJobs.map(job => (
                <div key={job.id} className="card">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                        <BriefcaseIcon size={18} className="text-gov-blue"/>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-bold text-slate-800 dark:text-slate-100">{job.title}</h3>
                          <span className="badge badge-pending text-[10px]">
                            {job.job_type || job.type}
                          </span>
                          {job.is_indefinite && (
                            <span className="badge badge-indefinite text-[10px]">Indefinite</span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {job.company || job.employer_name}
                        </p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-400">
                          {job.location && <span>📍 {job.location}</span>}
                          {job.salary    && <span>💰 {job.salary}</span>}
                          <span className="flex items-center gap-1">
                            <Clock size={11}/>
                            {job.start_date} → {job.is_indefinite ? "Open" : job.end_date}
                          </span>
                        </div>
                        {job.qualifications && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                            {job.qualifications}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleJob(job.id, "reject")}
                        disabled={!!processing}
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-gov-red transition-colors">
                        {processing === job.id + "reject"
                          ? <Loader2 size={15} className="animate-spin"/>
                          : <XCircle size={15}/>}
                      </button>
                      <button
                        onClick={() => handleJob(job.id, "approve")}
                        disabled={!!processing}
                        className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 text-emerald-600 transition-colors">
                        {processing === job.id + "approve"
                          ? <Loader2 size={15} className="animate-spin"/>
                          : <CheckCircle size={15}/>}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
