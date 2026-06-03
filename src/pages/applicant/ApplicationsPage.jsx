import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BriefcaseIcon, Calendar, ArrowRight, Search } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import MatchScore from "../../components/common/MatchScore";
import EmptyState from "../../components/common/EmptyState";
import { SkeletonTable } from "../../components/common/Skeletons";
import jobsService from "../../services/jobsService";
import usePagination from "../../hooks/usePagination";
import useDebounce from "../../hooks/useDebounce";
import { STATUS_LABELS, APPLICATION_PIPELINE, PIPELINE_LABELS } from "../../utils/constants";

function PipelineTracker({ status }) {
  const idx = APPLICATION_PIPELINE.indexOf(status);
  if (status === "rejected") return (
    <div className="flex items-center gap-1.5 text-xs text-gov-red font-semibold">
      <span className="w-2 h-2 bg-gov-red rounded-full"/> Rejected
    </div>
  );
  return (
    <div className="flex items-center gap-0.5 overflow-x-auto">
      {APPLICATION_PIPELINE.map((step, i) => {
        const done    = i < idx;
        const current = i === idx;
        return (
          <div key={step} className="flex items-center gap-0.5 flex-shrink-0">
            <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              current ? "bg-gov-blue text-white"
              : done   ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
              :          "bg-slate-100 text-slate-400 dark:bg-slate-700"
            }`}>{PIPELINE_LABELS[step]}</div>
            {i < APPLICATION_PIPELINE.length - 1 && (
              <div className={`w-2.5 h-0.5 ${done || current ? "bg-emerald-400" : "bg-slate-200 dark:bg-slate-600"}`}/>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ApplicationsPage() {
  const nav = useNavigate();
  const [searchRaw, setSearchRaw] = useState("");
  const [filter,    setFilter]    = useState("all");
  const search = useDebounce(searchRaw, 350);

  const { items: apps, loading, error, refetch } = usePagination(
    jobsService.myApplications,
    { search: search || undefined, status: filter !== "all" ? filter : undefined }
  );

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">My Applications</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Track all your job application statuses</p>
      </div>

      <div className="card mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input className="input pl-9" placeholder="Search applications…"
              value={searchRaw} onChange={e => setSearchRaw(e.target.value)}/>
          </div>
          <div className="flex gap-1.5 overflow-x-auto flex-wrap">
            {["all","submitted","under_review","shortlisted","interview_scheduled","hired","rejected"].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filter === s ? "bg-gov-blue text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}>{s.replace(/_/g, " ")}</button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <SkeletonTable rows={4}/>
      ) : error ? (
        <div className="card text-red-500 text-sm text-center py-8">{error}</div>
      ) : apps.length === 0 ? (
        <EmptyState icon="inbox" title="No applications yet"
          desc={filter !== "all" ? "No applications match this filter." : "Start applying to jobs and track them here."}
          action={filter !== "all"
            ? <button onClick={() => setFilter("all")} className="btn-secondary text-sm py-2">Show All</button>
            : <button onClick={() => nav("/applicant/jobs")} className="btn-primary text-sm py-2">Browse Jobs</button>
          }/>
      ) : (
        <div className="space-y-4">
          {apps.map(app => {
            const s = STATUS_LABELS[app.status] || {};
            const jobTitle   = app.job_title  || app.job?.title    || "—";
            const companyName= app.company    || app.job?.company  || "—";
            const appliedDate= app.applied_date || app.created_at?.slice(0,10) || "—";

            return (
              <div key={app.id} className="card hover:shadow-md transition-all">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gov-blue/10 flex items-center justify-center flex-shrink-0">
                      <BriefcaseIcon size={18} className="text-gov-blue"/>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-slate-100">{jobTitle}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{companyName}</p>
                    </div>
                  </div>
                  <span className={`badge flex-shrink-0 ${s.cls || "badge-pending"}`}>{s.label || app.status}</span>
                </div>

                <div className="mb-3 overflow-x-auto">
                  <PipelineTracker status={app.status}/>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-3">
                  <span className="flex items-center gap-1"><Calendar size={11}/> Applied: {appliedDate}</span>
                  {app.interview_date && (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                      <Calendar size={11}/> Interview: {app.interview_date}
                    </span>
                  )}
                  {app.match_score != null && (
                    <span className="font-semibold text-gov-blue">{app.match_score}% match</span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  {app.match_score != null
                    ? <MatchScore score={app.match_score} size="sm"/>
                    : <span/>
                  }
                  <button onClick={() => nav(`/jobs/${app.job_id || app.job?.id}`)}
                    className="text-xs text-gov-blue hover:underline flex items-center gap-1">
                    View Job <ArrowRight size={12}/>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
