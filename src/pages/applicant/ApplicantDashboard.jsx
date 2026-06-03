import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BriefcaseIcon, FileText, Bell, CheckCircle, Clock, Star, ArrowRight, AlertCircle } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import JobCard from "../../components/common/JobCard";
import { SkeletonCard, SkeletonStat } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import { useAuth } from "../../context/AuthContext";
import { useNotif } from "../../context/NotifContext";
import useApi from "../../hooks/useApi";
import analyticsService from "../../services/analyticsService";
import jobsService from "../../services/jobsService";
import { STATUS_LABELS } from "../../utils/constants";

export default function ApplicantDashboard() {
  const { user } = useAuth();
  const { unread } = useNotif();
  const nav = useNavigate();

  const { data: stats,    loading: statsLoading }  = useApi(analyticsService.applicantStats);
  const { data: jobsData, loading: jobsLoading }   = useApi(jobsService.list, { status: "active", page_size: 3 });
  const { data: appsData, loading: appsLoading }   = useApi(jobsService.myApplications, { page_size: 3 });

  const recommendedJobs = jobsData?.results || [];
  const recentApps      = appsData?.results  || [];

  // Profile completion from backend
  const profilePct = stats?.profile_completion ?? 0;

  const PROFILE_FIELDS = [
    { label: "Profile Picture",   done: stats?.has_avatar     ?? false },
    { label: "Personal Info",     done: stats?.has_basic_info ?? false },
    { label: "Skills",            done: stats?.has_skills     ?? false },
    { label: "Education",         done: stats?.has_education  ?? false },
    { label: "Work Experience",   done: stats?.has_experience ?? false },
    { label: "Resume / CV",       done: stats?.has_resume     ?? false },
  ];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">
          Good {getGreeting()}, {user?.first_name || user?.name?.split(" ")[0]}! 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
          Here's your employment activity summary.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statsLoading ? Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i}/>) : (
          <>
            <StatCard icon={<FileText size={22}/>}   label="Total Applications" value={stats?.total_applications ?? 0}  color="blue"/>
            <StatCard icon={<Clock size={22}/>}       label="Under Review"       value={stats?.under_review       ?? 0}  color="gold"/>
            <StatCard icon={<CheckCircle size={22}/>} label="Interviews"         value={stats?.interviews         ?? 0}  color="green"/>
            <StatCard icon={<Bell size={22}/>}        label="New Notifications"  value={unread}                         color="red"/>
          </>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recommended jobs */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 dark:text-slate-100">Recommended Jobs</h2>
              <button onClick={() => nav("/applicant/jobs")}
                className="text-sm text-gov-blue hover:underline flex items-center gap-1">
                View all <ArrowRight size={14}/>
              </button>
            </div>
            {jobsLoading
              ? <div className="space-y-3">{Array.from({length:3}).map((_,i)=><SkeletonCard key={i}/>)}</div>
              : recommendedJobs.length === 0
                ? <EmptyState icon="jobs" title="No jobs available" desc="Check back soon for new postings."/>
                : <div className="space-y-3">
                    {recommendedJobs.map(job => (
                      <JobCard key={job.id} job={job} showMatch role="applicant"/>
                    ))}
                  </div>
            }
          </div>

          {/* Recent Applications */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 dark:text-slate-100">Recent Applications</h2>
              <button onClick={() => nav("/applicant/applications")}
                className="text-sm text-gov-blue hover:underline flex items-center gap-1">
                View all <ArrowRight size={14}/>
              </button>
            </div>
            {appsLoading
              ? <div className="card"><div className="space-y-3">{Array.from({length:3}).map((_,i)=>(
                  <div key={i} className="flex items-center gap-3">
                    <div className="skeleton w-9 h-9 rounded-xl"/>
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-2/3"/>
                      <div className="skeleton h-2.5 w-1/3"/>
                    </div>
                    <div className="skeleton h-5 w-16 rounded-full"/>
                  </div>
                ))}</div></div>
              : recentApps.length === 0
                ? <EmptyState icon="inbox" title="No applications yet"
                    desc="Start applying to jobs and track them here."
                    action={<button onClick={() => nav("/applicant/jobs")} className="btn-primary text-sm py-2">Browse Jobs</button>}/>
                : (
                  <div className="card p-0 overflow-hidden">
                    {recentApps.map((app, i) => {
                      const s = STATUS_LABELS[app.status] || {};
                      return (
                        <div key={app.id}
                          className={`flex items-center gap-4 px-5 py-4 ${i < recentApps.length-1 ? "border-b border-slate-100 dark:border-slate-700" : ""}`}>
                          <div className="w-9 h-9 rounded-xl bg-gov-blue/10 flex items-center justify-center flex-shrink-0">
                            <BriefcaseIcon size={16} className="text-gov-blue"/>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                              {app.job_title || app.job?.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {app.company || app.job?.company} • {app.applied_date || app.created_at?.slice(0,10)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className={`badge ${s.cls || "badge-pending"}`}>{s.label || app.status}</span>
                            {app.match_score != null && (
                              <span className="text-xs text-slate-400">{app.match_score}%</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
            }
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Profile completion */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Profile Completion</h3>
              <span className={`font-black text-lg ${profilePct >= 80 ? "text-emerald-500" : "text-yellow-500"}`}>
                {statsLoading ? "…" : `${profilePct}%`}
              </span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full mb-4 overflow-hidden">
              <div
                className={`h-full rounded-full progress-animated ${profilePct >= 80 ? "bg-emerald-500" : "bg-yellow-500"}`}
                style={{ width: `${profilePct}%` }}
              />
            </div>
            {!statsLoading && (
              <div className="space-y-2">
                {PROFILE_FIELDS.map(item => (
                  <div key={item.label} className="flex items-center gap-2 text-xs">
                    {item.done
                      ? <CheckCircle size={13} className="text-emerald-500 flex-shrink-0"/>
                      : <AlertCircle size={13} className="text-slate-300 dark:text-slate-600 flex-shrink-0"/>}
                    <span className={item.done ? "text-slate-600 dark:text-slate-300" : "text-slate-400"}>
                      {item.label}
                    </span>
                    {!item.done && (
                      <button onClick={() => nav("/applicant/profile")}
                        className="ml-auto text-gov-blue text-[10px] font-bold hover:underline">Add</button>
                    )}
                  </div>
                ))}
              </div>
            )}
            {!statsLoading && profilePct < 100 && (
              <button onClick={() => nav("/applicant/profile")}
                className="btn-primary w-full justify-center mt-4 py-2 text-sm">
                Complete Profile
              </button>
            )}
          </div>

          {/* Upcoming interview */}
          {stats?.next_interview && (
            <div className="card border-l-4 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/10">
              <div className="flex items-start gap-2.5">
                <CheckCircle size={16} className="text-emerald-500 mt-0.5 flex-shrink-0"/>
                <div>
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-100">Upcoming Interview</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {stats.next_interview.company} — {stats.next_interview.date}
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">
                    Reminder set
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Job matches tip */}
          {!statsLoading && (stats?.new_matches ?? 0) > 0 && (
            <div className="card bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
              <Star size={18} className="text-gov-gold mb-2"/>
              <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                {stats.new_matches} new job {stats.new_matches === 1 ? "match" : "matches"}!
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Jobs matching your skills were posted recently.
              </p>
              <button onClick={() => nav("/applicant/jobs")}
                className="btn-primary w-full justify-center mt-3 py-2 text-xs">
                View Matches
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}
