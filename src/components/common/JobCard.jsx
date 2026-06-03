import { MapPin, Clock, Banknote, Calendar, Bookmark, Users, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MatchScore from "./MatchScore";

const STATUS_MAP = {
  active:     { label:"Active",     cls:"badge-active"     },
  closed:     { label:"Closed",     cls:"badge-closed"     },
  expired:    { label:"Expired",    cls:"badge-expired"    },
  indefinite: { label:"Indefinite", cls:"badge-indefinite" },
  pending:    { label:"Pending",    cls:"badge-pending"    },
};

export default function JobCard({ job, showMatch = false, role = "guest" }) {
  const nav = useNavigate();
  const status = job.indefinite ? "indefinite" : job.status;
  const s = STATUS_MAP[status] || STATUS_MAP.active;

  return (
    <div className="card hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group cursor-pointer"
      onClick={() => nav(`/jobs/${job.id}`)}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-gov-blue transition-colors line-clamp-1">
            {job.title}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{job.company}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={s.cls}>{s.label}</span>
          {role === "applicant" && (
            <button onClick={e=>e.stopPropagation()} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <Bookmark size={16} className="text-slate-400" />
            </button>
          )}
        </div>
      </div>

      {/* Type badge */}
      <span className="inline-block bg-blue-50 dark:bg-blue-900/30 text-gov-blue dark:text-blue-300 text-xs font-semibold px-2.5 py-0.5 rounded-full mb-3">
        {job.type}
      </span>

      {/* Details */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
        {job.salary && (
          <div className="flex items-center gap-1.5">
            <Banknote size={13} className="text-emerald-500 flex-shrink-0"/>
            <span className="truncate">{job.salary}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <MapPin size={13} className="text-red-400 flex-shrink-0"/>
          <span className="truncate">{job.location}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="flex-shrink-0"/>
          <span>{job.start_date}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={13} className="flex-shrink-0"/>
          <span>{job.applicants} applicants</span>
        </div>
      </div>

      {/* Qualifications preview */}
      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
        <span className="font-medium text-slate-600 dark:text-slate-300">Requirements: </span>
        {job.qualifications}
      </p>

      {/* Match score for applicants */}
      {showMatch && job.match_score && (
        <div className="mb-3">
          <MatchScore score={job.match_score} />
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
        <span className="text-xs text-slate-400">
          {job.indefinite ? "Open until filled" : `Closes ${job.end_date}`}
        </span>
        <span className="text-xs font-semibold text-gov-blue flex items-center gap-1 group-hover:gap-2 transition-all">
          View Details <ArrowRight size={13}/>
        </span>
      </div>
    </div>
  );
}
