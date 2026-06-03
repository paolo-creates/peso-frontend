import { Loader2 } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import { SkeletonStat } from "../../components/common/Skeletons";
import useApi from "../../hooks/useApi";
import analyticsService from "../../services/analyticsService";
import { Users, BriefcaseIcon, FileText, TrendingUp } from "lucide-react";

const PIE_COLORS = ["#10b981","#0038A8","#F4B400","#CE1126","#94a3b8"];

export default function AnalyticsPage() {
  const { data: overview,    loading: ovLoading  } = useApi(analyticsService.overview);
  const { data: appsChartRaw,loading: appLoading } = useApi(analyticsService.applicationsChart);
  const { data: jobsChartRaw,loading: jobLoading } = useApi(analyticsService.jobsChart);

  // Normalise chart data: accept array or paginated { results }
  const appsChart = Array.isArray(appsChartRaw)
    ? appsChartRaw
    : (appsChartRaw?.results || appsChartRaw?.monthly || []);

  const jobsChart = Array.isArray(jobsChartRaw)
    ? jobsChartRaw
    : (jobsChartRaw?.results || jobsChartRaw?.monthly || []);

  // Pie data from overview
  const pieData = overview?.application_status_breakdown
    ? Object.entries(overview.application_status_breakdown).map(([name, value]) => ({ name, value }))
    : [];

  const jobTypeData = overview?.job_type_breakdown
    ? Object.entries(overview.job_type_breakdown).map(([name, count]) => ({ name, count }))
    : [];

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">Analytics</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          System-wide employment statistics for San Rafael, Bulacan
        </p>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {ovLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i}/>)
        ) : (
          <>
            <StatCard icon={<Users size={22}/>}         label="Total Registered"    value={(overview?.total_users ?? 0).toLocaleString()}         change={overview?.new_users_this_month}         changeLabel="this month" color="blue"/>
            <StatCard icon={<BriefcaseIcon size={22}/>} label="Jobs Posted (Total)" value={(overview?.total_jobs ?? 0).toLocaleString()}           change={overview?.new_jobs_this_month}          changeLabel="this month" color="green"/>
            <StatCard icon={<FileText size={22}/>}      label="Total Applications"  value={(overview?.total_applications ?? 0).toLocaleString()}   change={overview?.new_applications_this_month}  changeLabel="this month" color="gold"/>
            <StatCard icon={<TrendingUp size={22}/>}    label="Placement Rate"      value={`${overview?.placement_rate ?? 0}%`}                    change={overview?.placement_rate_change}        changeLabel="% vs last month" color="red"/>
          </>
        )}
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Applications over time */}
        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-1">Applications Over Time</h2>
          <p className="text-xs text-slate-400 mb-4">Monthly application submissions</p>
          {appLoading ? (
            <div className="h-52 flex items-center justify-center">
              <Loader2 size={24} className="animate-spin text-gov-blue"/>
            </div>
          ) : appsChart.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-slate-400">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={appsChart}>
                <defs>
                  <linearGradient id="appGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#0038A8" stopOpacity={0.18}/>
                    <stop offset="95%" stopColor="#0038A8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700"/>
                <XAxis dataKey="month" tick={{ fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ borderRadius:"12px", border:"none", boxShadow:"0 4px 20px rgba(0,0,0,0.1)" }}/>
                <Area type="monotone" dataKey="applications" name="Applications" stroke="#0038A8" strokeWidth={2.5} fill="url(#appGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Application status breakdown */}
        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-1">Application Status Breakdown</h2>
          <p className="text-xs text-slate-400 mb-4">Current distribution of all applications</p>
          {ovLoading ? (
            <div className="h-52 flex items-center justify-center">
              <Loader2 size={24} className="animate-spin text-gov-blue"/>
            </div>
          ) : pieData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-slate-400">No data available</div>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]}/>)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius:"12px", border:"none" }}/>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}/>
                      <span className="text-slate-600 dark:text-slate-300 capitalize">
                        {d.name.replace(/_/g, " ")}
                      </span>
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Jobs posted monthly */}
        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-1">Jobs Posted Monthly</h2>
          <p className="text-xs text-slate-400 mb-4">Number of job postings created per month</p>
          {jobLoading ? (
            <div className="h-52 flex items-center justify-center">
              <Loader2 size={24} className="animate-spin text-gov-blue"/>
            </div>
          ) : jobsChart.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-slate-400">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={jobsChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700"/>
                <XAxis dataKey="month" tick={{ fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize:11 }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ borderRadius:"12px", border:"none" }}/>
                <Bar dataKey="jobs" name="Jobs Posted" fill="#CE1126" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Jobs by employment type */}
        <div className="card">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 mb-1">Jobs by Employment Type</h2>
          <p className="text-xs text-slate-400 mb-4">Breakdown of active job postings by type</p>
          {ovLoading ? (
            <div className="h-52 flex items-center justify-center">
              <Loader2 size={24} className="animate-spin text-gov-blue"/>
            </div>
          ) : jobTypeData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-slate-400">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={jobTypeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-slate-700" horizontal={false}/>
                <XAxis type="number" tick={{ fontSize:11 }} axisLine={false} tickLine={false}/>
                <YAxis dataKey="name" type="category" tick={{ fontSize:11 }} axisLine={false} tickLine={false} width={75}/>
                <Tooltip contentStyle={{ borderRadius:"12px", border:"none" }}/>
                <Bar dataKey="count" name="Jobs" fill="#0038A8" radius={[0,6,6,0]}/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
