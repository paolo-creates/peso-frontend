import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, UserPlus, Users, Building2, CheckCircle, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/common/ThemeToggle";
import PesoLogo from "../../components/common/PesoLogo";

const FIELD_LABELS = {
  email: "Email", password: "Password", first_name: "First Name",
  last_name: "Last Name", phone: "Phone", company_name: "Company Name",
};

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const [role,    setRole]    = useState(searchParams.get("role") || "applicant");
  const [showPw,  setShowPw]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    first_name:"", last_name:"", email:"",
    password:"", confirm:"", phone:"", company_name:"",
  });

  const { register, loading, error, clearError } = useAuth();
  const nav = useNavigate();

  useEffect(() => { clearError(); setFieldErrors({}); }, [role, clearError]);

  const update = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setFieldErrors(e => ({ ...e, [k]: undefined }));
    clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setFieldErrors(e => ({ ...e, confirm: "Passwords do not match." }));
      return;
    }
    const payload = {
      first_name: form.first_name,
      last_name:  form.last_name,
      email:      form.email,
      password:   form.password,
      phone:      form.phone,
      role,
      ...(role === "employer" ? { company_name: form.company_name } : {}),
    };
    const result = await register(payload);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => nav("/login"), 3000);
    } else if (result.fieldErrors) {
      const mapped = {};
      Object.entries(result.fieldErrors).forEach(([k, v]) => {
        mapped[k] = Array.isArray(v) ? v[0] : v;
      });
      setFieldErrors(mapped);
    }
  };

  if (success) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0a1628] p-4">
      <div className="card w-full max-w-md text-center py-10">
        <CheckCircle size={48} className="text-emerald-500 mx-auto mb-4"/>
        <h2 className="font-display text-xl font-black text-slate-800 dark:text-slate-100 mb-2">
          Account Created!
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">
          Your account has been registered successfully.
        </p>
        {role === "employer" && (
          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
            Employer accounts require PESO approval before you can post jobs.
          </p>
        )}
        <p className="text-xs text-slate-400 mt-4">Redirecting to login…</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a1628]">
      <div className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto">
        <PesoLogo/>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-slate-500 hover:text-gov-blue transition-colors hidden sm:block">
            Already registered? <span className="font-semibold text-gov-blue">Sign In</span>
          </Link>
          <ThemeToggle/>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-xl">
          <div className="card">
            <div className="text-center mb-6">
              <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">
                Create Your Account
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Join PESO San Rafael — free for job seekers and employers
              </p>
            </div>

            {/* Role selector */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { value:"applicant", label:"Job Seeker",  icon:<Users size={20}/>,     desc:"Find jobs & apply" },
                { value:"employer",  label:"Employer",    icon:<Building2 size={20}/>, desc:"Post jobs & hire" },
              ].map(r => (
                <button key={r.value} type="button" onClick={() => setRole(r.value)}
                  className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                    role === r.value
                      ? "border-gov-blue bg-blue-50 dark:bg-blue-900/20"
                      : "border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500"
                  }`}>
                  <div className={`mb-2 ${role === r.value ? "text-gov-blue" : "text-slate-400"}`}>{r.icon}</div>
                  <div className={`font-bold text-sm ${role === r.value ? "text-gov-blue dark:text-blue-300" : "text-slate-700 dark:text-slate-200"}`}>{r.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{r.desc}</div>
                  {role === r.value && (
                    <CheckCircle size={14} className="absolute top-3 right-3 text-gov-blue"/>
                  )}
                </button>
              ))}
            </div>

            {/* Global error */}
            {error && (
              <div className="mb-4 flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm border border-red-100 dark:border-red-800">
                <AlertCircle size={15} className="flex-shrink-0 mt-0.5"/>{error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {["first_name","last_name"].map(k => (
                  <div key={k}>
                    <label className="label">{FIELD_LABELS[k]} *</label>
                    <input className={`input ${fieldErrors[k] ? "input-error" : ""}`}
                      value={form[k]} onChange={e => update(k, e.target.value)} required
                      placeholder={k === "first_name" ? "Maria" : "Santos"}/>
                    {fieldErrors[k] && <p className="text-xs text-gov-red mt-1">{fieldErrors[k]}</p>}
                  </div>
                ))}
              </div>

              <div>
                <label className="label">Email Address *</label>
                <input type="email" className={`input ${fieldErrors.email ? "input-error" : ""}`}
                  value={form.email} onChange={e => update("email", e.target.value)} required
                  placeholder="you@email.com" autoComplete="email"/>
                {fieldErrors.email && <p className="text-xs text-gov-red mt-1">{fieldErrors.email}</p>}
              </div>

              <div>
                <label className="label">Phone Number *</label>
                <input className={`input ${fieldErrors.phone ? "input-error" : ""}`}
                  value={form.phone} onChange={e => update("phone", e.target.value)} required
                  placeholder="09XXXXXXXXX"/>
                {fieldErrors.phone && <p className="text-xs text-gov-red mt-1">{fieldErrors.phone}</p>}
              </div>

              {role === "employer" && (
                <div>
                  <label className="label">Company Name *</label>
                  <input className={`input ${fieldErrors.company_name ? "input-error" : ""}`}
                    value={form.company_name} onChange={e => update("company_name", e.target.value)} required
                    placeholder="ABC Company Inc."/>
                  {fieldErrors.company_name && <p className="text-xs text-gov-red mt-1">{fieldErrors.company_name}</p>}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Password *</label>
                  <div className="relative">
                    <input type={showPw ? "text" : "password"}
                      className={`input pr-10 ${fieldErrors.password ? "input-error" : ""}`}
                      value={form.password} onChange={e => update("password", e.target.value)}
                      required placeholder="Min. 8 characters" autoComplete="new-password"/>
                    <button type="button" onClick={() => setShowPw(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPw ? <EyeOff size={14}/> : <Eye size={14}/>}
                    </button>
                  </div>
                  {fieldErrors.password && <p className="text-xs text-gov-red mt-1">{fieldErrors.password}</p>}
                </div>
                <div>
                  <label className="label">Confirm Password *</label>
                  <input type="password"
                    className={`input ${fieldErrors.confirm ? "input-error" : ""}`}
                    value={form.confirm} onChange={e => update("confirm", e.target.value)}
                    required placeholder="Re-enter password" autoComplete="new-password"/>
                  {fieldErrors.confirm && <p className="text-xs text-gov-red mt-1">{fieldErrors.confirm}</p>}
                </div>
              </div>

              {role === "employer" && (
                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl text-xs text-yellow-700 dark:text-yellow-300 border border-yellow-100 dark:border-yellow-800">
                  ⚠️ Employer accounts require PESO approval before posting jobs. You will be notified within 1–2 business days.
                </div>
              )}

              <button type="submit" disabled={loading}
                className="btn-primary w-full justify-center py-3">
                {loading
                  ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                  : <UserPlus size={18}/>}
                {loading ? "Creating account…" : "Create Account"}
              </button>
            </form>

            <p className="text-center text-xs text-slate-400 mt-4">
              By registering, you agree to our{" "}
              <a href="#" className="text-gov-blue hover:underline">Terms of Service</a> and{" "}
              <a href="#" className="text-gov-blue hover:underline">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
