import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_HOME = {
  applicant: "/applicant",
  employer:  "/employer",
  employee:  "/peso",
  admin:     "/admin",
};

/** Shows a full-screen spinner while the auth state is being hydrated */
function AuthSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0a1628]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-gov-blue/20 border-t-gov-blue rounded-full animate-spin"/>
        <p className="text-sm text-slate-400 font-medium">Loading PESO…</p>
      </div>
    </div>
  );
}

/** Redirect if not authenticated */
export function RequireAuth({ children }) {
  const { user, hydrated } = useAuth();
  const location = useLocation();
  if (!hydrated) return <AuthSpinner />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

/** Redirect if authenticated (for login / register pages) */
export function RedirectIfAuth({ children }) {
  const { user, hydrated } = useAuth();
  if (!hydrated) return <AuthSpinner />;
  if (user) return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  return children;
}

/** Require a specific role or array of roles */
export function RequireRole({ roles, children }) {
  const { user, hydrated } = useAuth();
  const location = useLocation();
  if (!hydrated) return <AuthSpinner />;
  if (!user)   return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  return children;
}
