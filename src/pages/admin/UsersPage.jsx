import { useState, useCallback, useEffect } from "react";
import { Search, CheckCircle, UserX, ShieldCheck, Loader2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { SkeletonTable } from "../../components/common/Skeletons";
import EmptyState from "../../components/common/EmptyState";
import userService from "../../services/userService";
import { useNotif } from "../../context/NotifContext";
import { USER_ROLE_LABELS, USER_ROLE_COLORS } from "../../utils/constants";
import useDebounce from "../../hooks/useDebounce";

const STATUS_BADGE = {
  active:   "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  inactive: "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400",
  pending:  "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
};

export default function UsersPage() {
  const { addToast } = useNotif();
  const [users,      setUsers]      = useState([]);
  const [count,      setCount]      = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [processing, setProcessing] = useState(null);
  const [error,      setError]      = useState(null);

  const [searchRaw,     setSearchRaw]     = useState("");
  const [roleFilter,    setRoleFilter]    = useState("");
  const [statusFilter,  setStatusFilter]  = useState("");
  const [page,          setPage]          = useState(1);

  const search = useDebounce(searchRaw, 400);

  const fetchUsers = useCallback(async (p = 1) => {
    setLoading(true); setError(null);
    try {
      const data = await userService.listUsers({
        search:  search      || undefined,
        role:    roleFilter  || undefined,
        status:  statusFilter|| undefined,
        page: p, page_size: 20,
      });
      setUsers(data?.results || (Array.isArray(data) ? data : []));
      setCount(data?.count   || 0);
      setPage(p);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => { fetchUsers(1); }, [fetchUsers]);

  const handleAction = async (id, action) => {
    setProcessing(id + action);
    try {
      if (action === "activate")  await userService.activateUser(id);
      if (action === "deactivate") await userService.deactivateUser(id);
      if (action === "approve")   await userService.approveEmployer(id);
      setUsers(us => us.map(u => {
        if (u.id !== id) return u;
        return { ...u, status: action === "deactivate" ? "inactive" : "active" };
      }));
      addToast(
        action === "activate"   ? "User activated."  :
        action === "deactivate" ? "User deactivated." :
                                  "Employer approved.",
        "success"
      );
    } catch { addToast("Action failed.", "error"); }
    finally { setProcessing(null); }
  };

  const totalPages = Math.ceil(count / 20);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">User Management</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          {loading ? "Loading…" : `${count} user${count !== 1 ? "s" : ""} total`}
        </p>
      </div>

      <div className="card mb-5">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input className="input pl-9" placeholder="Search by name or email…"
              value={searchRaw} onChange={e => setSearchRaw(e.target.value)}/>
          </div>
          <select className="input w-auto text-sm" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="applicant">Applicant</option>
            <option value="employer">Employer</option>
            <option value="employee">PESO Staff</option>
            <option value="admin">Admin</option>
          </select>
          <select className="input w-auto text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {loading ? <SkeletonTable rows={8}/> : error ? (
        <div className="card text-center py-10 text-red-500 text-sm">{error}</div>
      ) : users.length === 0 ? (
        <EmptyState icon="users" title="No users found" desc="Try adjusting your filters."/>
      ) : (
        <>
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
                  <tr>
                    {["User","Role","Status","Joined","Actions"].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gov-blue flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                            {(u.first_name || u.name || "?")[0]}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                              {u.first_name} {u.last_name}
                            </p>
                            <p className="text-xs text-slate-400 truncate max-w-[180px]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${USER_ROLE_COLORS[u.role] || ""}`}>
                          {USER_ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${STATUS_BADGE[u.status] || "badge-pending"}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                        {u.date_joined?.slice(0,10) || u.created_at?.slice(0,10) || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          {u.status === "pending" && (
                            <button onClick={() => handleAction(u.id, "approve")}
                              disabled={!!processing}
                              className="flex items-center gap-1 text-xs btn-secondary py-1 px-2.5 text-emerald-700 border-emerald-200 dark:text-emerald-300 dark:border-emerald-700">
                              {processing === u.id + "approve" ? <Loader2 size={11} className="animate-spin"/> : <ShieldCheck size={11}/>}
                              Approve
                            </button>
                          )}
                          {u.status === "active" && (
                            <button onClick={() => handleAction(u.id, "deactivate")}
                              disabled={!!processing}
                              className="flex items-center gap-1 text-xs btn-secondary py-1 px-2.5 text-slate-500">
                              {processing === u.id + "deactivate" ? <Loader2 size={11} className="animate-spin"/> : <UserX size={11}/>}
                              Deactivate
                            </button>
                          )}
                          {u.status === "inactive" && (
                            <button onClick={() => handleAction(u.id, "activate")}
                              disabled={!!processing}
                              className="flex items-center gap-1 text-xs btn-secondary py-1 px-2.5 text-emerald-700 dark:text-emerald-300">
                              {processing === u.id + "activate" ? <Loader2 size={11} className="animate-spin"/> : <CheckCircle size={11}/>}
                              Activate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button onClick={() => fetchUsers(page - 1)} disabled={page <= 1}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Previous</button>
              <span className="text-sm text-slate-500 px-2">Page {page} of {totalPages}</span>
              <button onClick={() => fetchUsers(page + 1)} disabled={page >= totalPages}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
