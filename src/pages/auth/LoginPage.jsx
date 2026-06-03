import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, LogIn, AlertCircle, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/common/ThemeToggle";
import PesoLogo from "../../components/common/PesoLogo";

const ROLE_HOME = {
  applicant: "/applicant",
  employer:  "/employer",
  employee:  "/peso",
  admin:     "/admin",
};

export default function LoginPage() {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const { login, loading, error, clearError } = useAuth();
  const nav      = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const sessionExpired = params.get("session") === "expired";
  const from = location.state?.from;

  useEffect(() => { clearError(); }, [clearError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = await login(email, password);
    if (user) {
      nav(from || ROLE_HOME[user.role] || "/", { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0a1628]">
      {/* ── Left panel ── */}
      <div className="hidden lg:flex w-1/2 hero-bg flex-col justify-between p-12 relative overflow-hidden">
        <PesoLogo white size="lg"/>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 glass-card px-4 py-2 text-white/80 text-xs font-semibold mb-6">
            <ShieldCheck size={14}/> Official PESO Employment Portal
          </div>
          <h2 className="font-display text-4xl font-black text-white mb-4 leading-tight">
            Welcome Back to<br/>
            <span className="text-gov-gold">PESO San Rafael</span>
          </h2>
          <p className="text-white/75 leading-relaxed max-w-sm text-sm">
            The official Public Employment Service Office platform for
            Municipality of San Rafael, Bulacan.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {["1,200+ Job Seekers","340+ Employers","2,500+ Jobs Filled","98% Satisfaction"].map(s => (
              <div key={s} className="glass-card px-4 py-3 text-white/90 text-sm font-medium">{s}</div>
            ))}
          </div>
        </div>

        <p className="text-white/40 text-xs relative z-10">
          © {new Date().getFullYear()} PESO San Rafael | Republic of the Philippines
        </p>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col min-h-screen">
        <div className="flex items-center justify-between p-6">
          <div className="lg:hidden"><PesoLogo/></div>
          <div className="ml-auto"><ThemeToggle/></div>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <div className="w-full max-w-md">

            {/* Session expired banner */}
            {sessionExpired && (
              <div className="mb-5 flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300 rounded-xl text-sm">
                <AlertCircle size={16}/> Your session expired. Please sign in again.
              </div>
            )}

            {/* Redirected hint */}
            {from && !sessionExpired && (
              <div className="mb-5 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 text-gov-blue dark:text-blue-300 rounded-xl text-xs font-medium">
                Sign in to continue to your destination.
              </div>
            )}

            <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100 mb-1">
              Sign In
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-7">
              Access your PESO account
            </p>

            {/* API Error */}
            {error && (
              <div className="mb-5 flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm border border-red-100 dark:border-red-800">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5"/>{error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <input
                  type="email" autoComplete="email" required
                  value={email} onChange={e => { setEmail(e.target.value); clearError(); }}
                  className="input" placeholder="you@email.com"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0">Password</label>
                  <Link to="/forgot-password" className="text-xs text-gov-blue hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"} autoComplete="current-password" required
                    value={password} onChange={e => { setPassword(e.target.value); clearError(); }}
                    className="input pr-10" placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                    {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading || !email || !password}
                className="btn-primary w-full justify-center py-3 mt-2">
                {loading
                  ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                  : <LogIn size={18}/>}
                {loading ? "Signing in…" : "Sign In"}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
              Don't have an account?{" "}
              <Link to="/register" className="text-gov-blue font-semibold hover:underline">
                Register for free
              </Link>
            </p>

            <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-4">
              For PESO staff access, contact your administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
