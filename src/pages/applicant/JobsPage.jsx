import { useState, useCallback, useEffect } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import JobCard from "../../components/common/JobCard";
import EmptyState from "../../components/common/EmptyState";
import { SkeletonCard } from "../../components/common/Skeletons";
import jobsService from "../../services/jobsService";
import useDebounce from "../../hooks/useDebounce";
import { JOB_TYPES } from "../../utils/constants";

const PAGE_SIZE = 12;

export default function JobsPage() {
  const [jobs,     setJobs]     = useState([]);
  const [count,    setCount]    = useState(0);
  const [page,     setPage]     = useState(1);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const [search,   setSearch]   = useState("");
  const [type,     setType]     = useState("");
  const [status,   setStatus]   = useState("active");
  const [showFilter, setShowFilter] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const fetchJobs = useCallback(async (p = 1) => {
    setLoading(true); setError(null);
    try {
      const data = await jobsService.list({
        search: debouncedSearch || undefined,
        job_type: type  || undefined,
        status:   status || undefined,
        page: p, page_size: PAGE_SIZE,
      });
      setJobs(data?.results || (Array.isArray(data) ? data : []));
      setCount(data?.count  || 0);
      setPage(p);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, type, status]);

  useEffect(() => { fetchJobs(1); }, [fetchJobs]);

  const totalPages = Math.ceil(count / PAGE_SIZE);

  const clearFilters = () => { setSearch(""); setType(""); setStatus("active"); };
  const hasFilters   = search || type || status !== "active";

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">Browse Jobs</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Find your next opportunity in San Rafael, Bulacan
        </p>
      </div>

      {/* Search & filter bar */}
      <div className="card mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input className="input pl-9" placeholder="Search job title, company, or keyword…"
              value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          <div className="flex gap-2">
            <select className="input w-auto" value={type} onChange={e => setType(e.target.value)}>
              <option value="">All Types</option>
              {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <button onClick={() => setShowFilter(s => !s)}
              className={`btn-secondary px-3 ${showFilter ? "border-gov-blue text-gov-blue bg-blue-50 dark:bg-blue-900/20" : ""}`}>
              <SlidersHorizontal size={16}/>
            </button>
          </div>
        </div>

        {showFilter && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Status</p>
            <div className="flex gap-2 flex-wrap">
              {[
                { value:"active",    label:"Active"    },
                { value:"closed",    label:"Closed"    },
                { value:"expired",   label:"Expired"   },
                { value:"",          label:"All"       },
              ].map(s => (
                <button key={s.value} onClick={() => setStatus(s.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    status === s.value
                      ? "bg-gov-blue text-white"
                      : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                  }`}>{s.label}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {loading ? "Searching…" : (
            <>
              Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{jobs.length}</span>
              {count > PAGE_SIZE && <> of <span className="font-semibold text-slate-700 dark:text-slate-200">{count}</span></>} jobs
              {debouncedSearch && <> for "<span className="text-gov-blue">{debouncedSearch}</span>"</>}
            </>
          )}
        </p>
        {hasFilters && (
          <button onClick={clearFilters}
            className="text-xs text-slate-400 hover:text-gov-red flex items-center gap-1 transition-colors">
            <X size={12}/> Clear filters
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="card border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm mb-4">
          {error}
        </div>
      )}

      {/* Job grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i}/>)}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState icon="search" title="No jobs found"
          desc="Try adjusting your search terms or filters."
          action={hasFilters && <button onClick={clearFilters} className="btn-secondary text-sm py-2">Clear filters</button>}
        />
      ) : (
        <>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {jobs.map(job => (
              <JobCard key={job.id} job={job} showMatch role="applicant"/>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => fetchJobs(page - 1)} disabled={page <= 1}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Previous</button>
              <span className="text-sm text-slate-500 dark:text-slate-400 px-2">
                Page {page} of {totalPages}
              </span>
              <button onClick={() => fetchJobs(page + 1)} disabled={page >= totalPages}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
