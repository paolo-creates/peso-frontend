import { useNavigate } from "react-router-dom";
import { Users, BriefcaseIcon, FileText, Clock, CheckCircle, XCircle, ArrowRight, Megaphone, ShieldCheck, Loader2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import { SkeletonStat, SkeletonCard } from "../../components/common/Skeletons";
import useApi from "../../hooks/useApi";
import analyticsService from "../../services/analyticsService";
import userService from "../../services/userService";
import jobsService from "../../services/jobsService";
import { useNotif } from "../../context/NotifContext";
import { useState } from "react";

export default function AdminDashboard() {
  const nav = useNavigate();
  const { addToast } = useNotif();
  const [processing, setProcessing] = useState(null);

  const { data: overview, loading: overviewLoading }     = useApi(analyticsService.overview);
  const { data: jobsChart, loading: jobsChartLoading }   = useApi(analyticsService.jobsChart);
  const { data: appsChart, loading: appsChartLoading }   = useApi(analyticsService.applicationsChart);
  const { data: pendingEmployers, loading: empLoading, refetch: refetchEmp } = useApi(
    userService.listUsers, { status: "pending", role: "employer", page_size: 5 }
  );
  const { data: pendingJobs, loading: jobsLoading, refetch: refetchJobs } = useApi(
    jobsService.list, { status: "pending", page_size: 5 }
  );

  const employers = pendingEmployers?.results || (Array.isArray(pendingEmployers) ? pendingEmployers : []);
  const pendingJobList = pendingJobs?.results || (Array.isArray(pendingJobs) ? pendingJobs : []);
  const chartJobs = jobsChart?.results || jobsChart || [];
  const chartApps = appsChart?.results || appsChart || [];

  const handleApproveEmployer = async (id, action) => {
    setProcessing(id + action);
    try {
      if (action === "approve") await userService.approveEmployer(id);
      else                       await userService.rejectEmployer(id);
      addToast(action === "approve" ? "Employer approved!" : "Employer rejected.", action === "approve" ? "success" : "info");
      refetchEmp();
    } catch { addToast("Action failed.", "error"); }
    finally { setProcessing(null); }
  };

  const handleApproveJob = async (id, action) => {
    setProcessing(id + action);
    try {
      if (action === "approve") await jobsService.approve(id);
      else                       await jobsService.reject(id);
      addToast(action === "approve" ? "Job posting approved!" : "Job posting rejected.", action === "approve" ? "success" : "info");
      refetchJobs();
    } catch { addToast("Action failed.", "error"); }
    finally { setProcessing(null); }
  };

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">Admin Dashboard</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">System overview for PESO San Rafael</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {overviewLoading ? (
          Array.from({length:4}).map((_,i) => <SkeletonStat key={i}/>)
        ) : (
          <>
            <StatCard icon={<Users size={22}/>}        label="Total Users"        value={overview?.total_users         ?? 0} change={overview?.new_users_this_month}       changeLabel="this month" color="blue"/>
            <StatCard icon={<BriefcaseIcon size={22}/>} label="Active Jobs"        value={overview?.active_jobs         ?? 0} change={overview?.new_jobs_this_month}        changeLabel="new" color="green"/>
            <StatCard icon={<FileText size={22}/>}      label="Total Applications" value={overview?.total_applications  ?? 0} change={overview?.new_applications_this_month} changeLabel="this month" color="gold"/>
            <StatCard icon={<Clock size={22}/>}         label="Pending Approvals"  value={overview?.pending_approvals   ?? 0} color="red"/>
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Applications Over Time</h2>
          {appsChartLoading ? (
            <div className="h-48 flex items-center justify-center"><Loader2 size={24} className="animate-spin text-gov-blue"/></div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartApps}>
                <defs>
                  <linearGradient id="appGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#0038A8" stopOpacity={0.18}/>
                    <stop offset="95%" stopColor="#0038A8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700"/>
                <XAxis dataKey="month" tick={{fontSize:11}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:11}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{borderRadius:"12px",border:"none",boxShadow:"0 4px 20px rgba(0,0,0,0.1)"}}/>
                <Area type="monotone" dataKey="applications" name="Applications" stroke="#0038A8" strokeWidth={2.5} fill="url(#appGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Jobs Posted Monthly</h2>
          {jobsChartLoading ? (
            <div className="h-48 flex items-center justify-center"><Loader2 size={24} className="animate-spin text-gov-blue"/></div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartJobs}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700"/>
                <XAxis dataKey="month" tick={{fontSize:11}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:11}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{borderRadius:"12px",border:"none",boxShadow:"0 4px 20px rgba(0,0,0,0.1)"}}/>
                <Bar dataKey="jobs" name="Jobs" fill="#CE1126" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending employer approvals */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck size={17} className="text-gov-blue"/> Pending Employer Accounts
            </h2>
            <button onClick={() => nav("/admin/approvals")} className="text-sm text-gov-blue hover:underline flex items-center gap-1">
              View all <ArrowRight size={14}/>
            </button>
          </div>
          {empLoading ? <SkeletonCard/> : employers.length === 0 ? (
            <div className="card text-center py-8">
              <CheckCircle size={32} className="text-emerald-400 mx-auto mb-2"/>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No pending employer approvals</p>
            </div>
          ) : (
            <div className="card p-0 overflow-hidden">
              {employers.map((emp, i) => (
                <div key={emp.id} className={`flex items-center gap-3 px-4 py-3.5 ${i < employers.length-1 ? "border-b border-slate-100 dark:border-slate-700" : ""}`}>
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold text-sm flex-shrink-0">
                    {(emp.company_name || emp.first_name || "?")[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                      {emp.company_name || `${emp.first_name} ${emp.last_name}`}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{emp.email}</p>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => handleApproveEmployer(emp.id, "reject")}
                      disabled={!!processing}
                      className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-gov-red transition-colors">
                      {processing === emp.id + "reject" ? <Loader2 size={14} className="animate-spin"/> : <XCircle size={14}/>}
                    </button>
                    <button onClick={() => handleApproveEmployer(emp.id, "approve")}
                      disabled={!!processing}
                      className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 text-emerald-600 transition-colors">
                      {processing === emp.id + "approve" ? <Loader2 size={14} className="animate-spin"/> : <CheckCircle size={14}/>}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending job approvals */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <BriefcaseIcon size={17} className="text-gov-red"/> Pending Job Postings
            </h2>
            <button onClick={() => nav("/admin/approvals")} className="text-sm text-gov-blue hover:underline flex items-center gap-1">
              View all <ArrowRight size={14}/>
            </button>
          </div>
          {jobsLoading ? <SkeletonCard/> : pendingJobList.length === 0 ? (
            <div className="card text-center py-8">
              <CheckCircle size={32} className="text-emerald-400 mx-auto mb-2"/>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No pending job postings</p>
            </div>
          ) : (
            <div className="card p-0 overflow-hidden">
              {pendingJobList.map((job, i) => (
                <div key={job.id} className={`flex items-center gap-3 px-4 py-3.5 ${i < pendingJobList.length-1 ? "border-b border-slate-100 dark:border-slate-700" : ""}`}>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <BriefcaseIcon size={14} className="text-gov-blue"/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">{job.title}</p>
                    <p className="text-xs text-slate-400">{job.company || job.employer_name} • {job.job_type || job.type}</p>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => handleApproveJob(job.id, "reject")}
                      disabled={!!processing}
                      className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-gov-red transition-colors">
                      {processing === job.id + "reject" ? <Loader2 size={14} className="animate-spin"/> : <XCircle size={14}/>}
                    </button>
                    <button onClick={() => handleApproveJob(job.id, "approve")}
                      disabled={!!processing}
                      className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 text-emerald-600 transition-colors">
                      {processing === job.id + "approve" ? <Loader2 size={14} className="animate-spin"/> : <CheckCircle size={14}/>}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Announcement CTA */}
      <div className="mt-6 card bg-gradient-to-r from-gov-blue/5 to-gov-red/5 border border-gov-blue/10">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gov-blue/10 rounded-xl">
              <Megaphone size={20} className="text-gov-blue"/>
            </div>
            <div>
              <p className="font-bold text-sm text-slate-800 dark:text-slate-100">Send a System Announcement</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Broadcast to all users, applicants, or employers</p>
            </div>
          </div>
          <button onClick={() => nav("/admin/announcements")} className="btn-primary flex-shrink-0">
            <Megaphone size={15}/> Compose
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
