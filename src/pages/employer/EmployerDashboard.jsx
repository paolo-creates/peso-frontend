import { useNavigate } from "react-router-dom";
import { BriefcaseIcon, Users, Eye, PlusCircle, ArrowRight, Edit, Trash2, XCircle } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import MatchScore from "../../components/common/MatchScore";
import { SkeletonStat, SkeletonCard } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import useApi from "../../hooks/useApi";
import analyticsService from "../../services/analyticsService";
import jobsService from "../../services/jobsService";
import { useAuth } from "../../context/AuthContext";
import { useNotif } from "../../context/NotifContext";
import { JOB_STATUS_LABELS } from "../../utils/constants";

export default function EmployerDashboard() {
  const nav = useNavigate();
  const { user } = useAuth();
  const { addToast } = useNotif();

  const { data: stats, loading: statsLoading }  = useApi(analyticsService.employerStats);
  const { data: jobsData, loading: jobsLoading, refetch: refetchJobs } = useApi(
    jobsService.list, { page_size: 5 }
  );

  const myJobs = jobsData?.results || (Array.isArray(jobsData) ? jobsData : []);

  const handleClose = async (id) => {
    try {
      await jobsService.close(id);
      addToast("Job posting closed.", "success");
      refetchJobs();
    } catch { addToast("Could not close posting.", "error"); }
  };

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">
            Employer Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {user?.company_name || user?.name} — Manage your job postings and applicants
          </p>
        </div>
        <button onClick={() => nav("/employer/jobs/new")} className="btn-primary flex-shrink-0">
          <PlusCircle size={16}/> Post a Job
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statsLoading ? Array.from({length:4}).map((_,i) => <SkeletonStat key={i}/>) : (
          <>
            <StatCard icon={<BriefcaseIcon size={22}/>} label="Active Job Posts"  value={stats?.active_jobs       ?? 0} color="blue"/>
            <StatCard icon={<Users size={22}/>}          label="Total Applicants"  value={stats?.total_applicants  ?? 0} color="green"/>
            <StatCard icon={<Users size={22}/>}          label="Shortlisted"       value={stats?.shortlisted       ?? 0} color="gold"/>
            <StatCard icon={<Eye size={22}/>}            label="Profile Views"     value={stats?.profile_views     ?? 0} color="red"/>
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* My jobs */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">My Job Postings</h2>
            <button onClick={() => nav("/employer/jobs")}
              className="text-sm text-gov-blue hover:underline flex items-center gap-1">
              View all <ArrowRight size={14}/>
            </button>
          </div>
          {jobsLoading ? (
            <div className="space-y-3">{Array.from({length:3}).map((_,i) => <SkeletonCard key={i}/>)}</div>
          ) : myJobs.length === 0 ? (
            <EmptyState icon="jobs" title="No job postings yet"
              action={<button onClick={() => nav("/employer/jobs/new")} className="btn-primary text-sm py-2">Post Your First Job</button>}/>
          ) : (
            <div className="space-y-3">
              {myJobs.map(job => {
                const s = JOB_STATUS_LABELS[job.status] || {};
                return (
                  <div key={job.id} className="card">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">{job.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {job.applicants_count ?? 0} applicants • {job.job_type || job.type}
                        </p>
                      </div>
                      <span className={`badge ${job.is_indefinite ? "badge-indefinite" : s.cls || "badge-pending"}`}>
                        {job.is_indefinite ? "Indefinite" : s.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <button onClick={() => nav(`/employer/applicants?job=${job.id}`)}
                        className="btn-secondary py-1.5 px-3 text-xs flex-1 justify-center">
                        <Users size={13}/> View Applicants
                      </button>
                      <button onClick={() => nav(`/employer/jobs/${job.id}/edit`)}
                        className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors">
                        <Edit size={14}/>
                      </button>
                      {job.status === "active" && (
                        <button onClick={() => handleClose(job.id)}
                          className="p-2 rounded-xl hover:bg-yellow-50 dark:hover:bg-yellow-900/20 text-slate-400 hover:text-yellow-600 transition-colors">
                          <XCircle size={14}/>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              <button onClick={() => nav("/employer/jobs/new")}
                className="w-full border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl py-3 text-sm text-slate-400 hover:border-gov-blue hover:text-gov-blue transition-all flex items-center justify-center gap-2">
                <PlusCircle size={15}/> Post New Job
              </button>
            </div>
          )}
        </div>

        {/* Top applicants summary */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">Recent Applicants</h2>
            <button onClick={() => nav("/employer/applicants")}
              className="text-sm text-gov-blue hover:underline flex items-center gap-1">
              View all <ArrowRight size={14}/>
            </button>
          </div>
          {statsLoading ? (
            <SkeletonCard/>
          ) : !stats?.recent_applicants?.length ? (
            <EmptyState icon="users" title="No applicants yet"
              desc="Applicants will appear here once they apply to your job postings."/>
          ) : (
            <div className="card p-0 overflow-hidden">
              {stats.recent_applicants.map((a, i) => (
                <div key={a.id}
                  className={`flex items-center gap-3 px-4 py-3 ${i < stats.recent_applicants.length-1 ? "border-b border-slate-100 dark:border-slate-700" : ""}`}>
                  <div className="w-9 h-9 rounded-xl bg-gov-blue flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {(a.applicant_name || a.name || "?")[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                      {a.applicant_name || a.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{a.job_title}</p>
                  </div>
                  {a.match_score != null && (
                    <span className={`text-sm font-black flex-shrink-0 ${
                      a.match_score >= 75 ? "text-emerald-600" : a.match_score >= 50 ? "text-yellow-600" : "text-red-500"
                    }`}>{a.match_score}%</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
