import { useNavigate } from "react-router-dom";
import { BriefcaseIcon, Users, FileText, CheckCircle, ArrowRight, Clock } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import { SkeletonStat, SkeletonCard } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import useApi from "../../hooks/useApi";
import analyticsService from "../../services/analyticsService";
import jobsService from "../../services/jobsService";
import { JOB_STATUS_LABELS, STATUS_LABELS } from "../../utils/constants";

export default function PESODashboard() {
  const nav = useNavigate();

  const { data: overview, loading: ovLoading }  = useApi(analyticsService.overview);
  const { data: jobsData, loading: jobsLoading } = useApi(jobsService.list, { page_size: 5 });
  const { data: appsData, loading: appsLoading } = useApi(jobsService.myApplications, { page_size: 5 });

  const recentJobs = jobsData?.results || (Array.isArray(jobsData) ? jobsData : []);
  const recentApps = appsData?.results || (Array.isArray(appsData) ? appsData : []);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">
          PESO Staff Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Manage employment services for San Rafael, Bulacan
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {ovLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i}/>)
        ) : (
          <>
            <StatCard icon={<BriefcaseIcon size={22}/>} label="Active Job Posts"   value={overview?.active_jobs ?? 0}          change={overview?.new_jobs_this_month}         changeLabel="new" color="blue"/>
            <StatCard icon={<FileText size={22}/>}      label="Applications Today" value={overview?.applications_today ?? 0}   color="gold"/>
            <StatCard icon={<Users size={22}/>}         label="Registered Seekers" value={overview?.total_applicants ?? 0}     change={overview?.new_applicants_this_month}   changeLabel="new" color="green"/>
            <StatCard icon={<Clock size={22}/>}         label="Pending Reviews"    value={overview?.pending_approvals ?? 0}    color="red"/>
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent jobs */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">Recent Job Postings</h2>
            <button onClick={() => nav("/peso/jobs")}
              className="text-sm text-gov-blue hover:underline flex items-center gap-1">
              Manage all <ArrowRight size={14}/>
            </button>
          </div>

          {jobsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i}/>)}
            </div>
          ) : recentJobs.length === 0 ? (
            <EmptyState icon="jobs" title="No job postings yet"/>
          ) : (
            <div className="space-y-2">
              {recentJobs.map(job => {
                const s = JOB_STATUS_LABELS[job.status] || {};
                return (
                  <div key={job.id} className="card flex items-center gap-3 py-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                      <BriefcaseIcon size={15} className="text-gov-blue"/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                        {job.title}
                      </p>
                      <p className="text-xs text-slate-400">
                        {job.company || job.employer_name} &bull; {job.applicants_count ?? 0} applicants
                      </p>
                    </div>
                    <span className={`badge flex-shrink-0 ${job.is_indefinite ? "badge-indefinite" : s.cls || "badge-pending"}`}>
                      {job.is_indefinite ? "Indefinite" : s.label || job.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent applications */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">Recent Applications</h2>
            <button onClick={() => nav("/peso/applications")}
              className="text-sm text-gov-blue hover:underline flex items-center gap-1">
              View all <ArrowRight size={14}/>
            </button>
          </div>

          {appsLoading ? (
            <SkeletonCard/>
          ) : recentApps.length === 0 ? (
            <EmptyState icon="inbox" title="No applications yet"/>
          ) : (
            <div className="card p-0 overflow-hidden">
              {recentApps.map((app, i) => {
                const s = STATUS_LABELS[app.status] || {};
                const title   = app.job_title || app.job?.title || "—";
                const company = app.company   || app.job?.company || "—";
                return (
                  <div key={app.id}
                    className={`flex items-center gap-3 px-4 py-3 ${
                      i < recentApps.length - 1 ? "border-b border-slate-100 dark:border-slate-700" : ""
                    }`}>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-bold text-xs flex-shrink-0">
                      {title[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{title}</p>
                      <p className="text-xs text-slate-400">{company}</p>
                    </div>
                    <span className={`badge flex-shrink-0 ${s.cls || "badge-pending"}`}>
                      {s.label || app.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
