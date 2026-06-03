import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, AlertCircle, Loader2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useNotif } from "../../context/NotifContext";
import jobsService from "../../services/jobsService";
import { JOB_TYPES } from "../../utils/constants";

const EMPTY_FORM = {
  title:"", job_type:"Full-time", description:"", qualifications:"",
  salary:"", salary_visible:true, location:"San Rafael, Bulacan",
  start_date:"", end_date:"", is_indefinite:false, slots:1,
};

export default function PostJobPage() {
  const nav = useNavigate();
  const { id } = useParams();          // present when editing
  const { addToast } = useNotif();
  const isEdit = Boolean(id);

  const [form,    setForm]    = useState(EMPTY_FORM);
  const [errors,  setErrors]  = useState({});
  const [saving,  setSaving]  = useState(false);
  const [loading, setLoading] = useState(isEdit);

  // If editing, pre-fill form
  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    jobsService.detail(id)
      .then(data => {
        setForm({
          title:          data.title           || "",
          job_type:       data.job_type        || data.type || "Full-time",
          description:    data.description     || "",
          qualifications: data.qualifications  || "",
          salary:         data.salary          || "",
          salary_visible: data.salary_visible  ?? true,
          location:       data.location        || "San Rafael, Bulacan",
          start_date:     data.start_date      || "",
          end_date:       data.end_date        || "",
          is_indefinite:  data.is_indefinite   ?? false,
          slots:          data.slots           || 1,
        });
      })
      .catch(() => addToast("Failed to load job data.", "error"))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const update = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim())          e.title          = "Job title is required.";
    if (!form.description.trim())    e.description    = "Description is required.";
    if (!form.qualifications.trim()) e.qualifications = "Qualifications are required.";
    if (!form.start_date)            e.start_date     = "Start date is required.";
    if (!form.is_indefinite && !form.end_date)
                                     e.end_date       = "End date is required (or enable Indefinite Hiring).";
    if (!form.is_indefinite && form.end_date && form.start_date && form.end_date < form.start_date)
                                     e.end_date       = "End date cannot be earlier than start date.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    const payload = {
      ...form,
      end_date: form.is_indefinite ? null : form.end_date,
    };

    try {
      if (isEdit) {
        await jobsService.update(id, payload);
        addToast("Job posting updated!", "success");
      } else {
        await jobsService.create(payload);
        addToast("Job posting submitted for PESO review!", "success");
      }
      nav("/employer/jobs");
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === "object") {
        const mapped = {};
        Object.entries(data).forEach(([k, v]) => { mapped[k] = Array.isArray(v) ? v[0] : v; });
        setErrors(mapped);
        addToast("Please fix the errors below.", "error");
      } else {
        addToast(data?.detail || "Failed to save job posting.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-gov-blue"/>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => nav(-1)}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors">
          <ArrowLeft size={18}/>
        </button>
        <div>
          <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">
            {isEdit ? "Edit Job Posting" : "Post a New Job"}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {isEdit ? "Update the details below." : "Fill in the details. PESO will review before publishing."}
          </p>
        </div>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Basic Info */}
          <div className="card space-y-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">Basic Information</h2>

            <div>
              <label className="label">Job Title *</label>
              <input className={`input ${errors.title ? "input-error" : ""}`}
                value={form.title} onChange={e => update("title", e.target.value)}
                placeholder="e.g. Customer Service Representative"/>
              {errors.title && <p className="text-xs text-gov-red mt-1 flex items-center gap-1"><AlertCircle size={11}/>{errors.title}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Employment Type *</label>
                <select className="input" value={form.job_type} onChange={e => update("job_type", e.target.value)}>
                  {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Number of Slots</label>
                <input type="number" min="1" className="input"
                  value={form.slots} onChange={e => update("slots", parseInt(e.target.value) || 1)}/>
              </div>
            </div>

            <div>
              <label className="label">Work Location</label>
              <input className="input" value={form.location}
                onChange={e => update("location", e.target.value)}
                placeholder="San Rafael, Bulacan"/>
            </div>
          </div>

          {/* Job Details */}
          <div className="card space-y-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">Job Details</h2>

            <div>
              <label className="label">Job Description *</label>
              <textarea className={`input resize-none ${errors.description ? "input-error" : ""}`}
                rows={5} value={form.description}
                onChange={e => update("description", e.target.value)}
                placeholder="Describe the role, responsibilities, and day-to-day tasks…"/>
              {errors.description && <p className="text-xs text-gov-red mt-1 flex items-center gap-1"><AlertCircle size={11}/>{errors.description}</p>}
            </div>

            <div>
              <label className="label">Qualifications & Requirements *</label>
              <textarea className={`input resize-none ${errors.qualifications ? "input-error" : ""}`}
                rows={4} value={form.qualifications}
                onChange={e => update("qualifications", e.target.value)}
                placeholder="List education, experience, skills, and certifications required…"/>
              {errors.qualifications && <p className="text-xs text-gov-red mt-1 flex items-center gap-1"><AlertCircle size={11}/>{errors.qualifications}</p>}
            </div>
          </div>

          {/* Compensation */}
          <div className="card space-y-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">Compensation</h2>
            <div>
              <label className="label">Salary / Compensation</label>
              <input className="input" value={form.salary}
                onChange={e => update("salary", e.target.value)}
                placeholder="e.g. ₱18,000 – ₱22,000/mo or Negotiable"/>
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input type="checkbox" className="rounded" checked={form.salary_visible}
                  onChange={e => update("salary_visible", e.target.checked)}/>
                <span className="text-xs text-slate-500 dark:text-slate-400">Show salary to applicants</span>
              </label>
            </div>
          </div>

          {/* Hiring Period */}
          <div className="card space-y-4">
            <h2 className="font-bold text-slate-800 dark:text-slate-100">Hiring Period</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Start Date *</label>
                <input type="date" className={`input ${errors.start_date ? "input-error" : ""}`}
                  value={form.start_date} onChange={e => update("start_date", e.target.value)}/>
                {errors.start_date && <p className="text-xs text-gov-red mt-1">{errors.start_date}</p>}
              </div>
              <div>
                <label className={`label ${form.is_indefinite ? "text-slate-400" : ""}`}>
                  End Date {!form.is_indefinite && "*"}
                </label>
                <input type="date"
                  className={`input ${errors.end_date ? "input-error" : ""} ${form.is_indefinite ? "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-700" : ""}`}
                  value={form.end_date} onChange={e => update("end_date", e.target.value)}
                  disabled={form.is_indefinite}/>
                {errors.end_date && <p className="text-xs text-gov-red mt-1 flex items-center gap-1"><AlertCircle size={11}/>{errors.end_date}</p>}
              </div>
            </div>

            <label className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl cursor-pointer border border-blue-100 dark:border-blue-800">
              <input type="checkbox" className="rounded mt-0.5" checked={form.is_indefinite}
                onChange={e => update("is_indefinite", e.target.checked)}/>
              <div>
                <p className="text-sm font-semibold text-gov-blue dark:text-blue-300">Indefinite Hiring</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Position remains open until filled. No expiry date needed.
                </p>
              </div>
            </label>
          </div>

          {/* Review note */}
          {!isEdit && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-100 dark:border-yellow-800 flex items-start gap-3">
              <AlertCircle size={16} className="text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0"/>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                <span className="font-bold">Review Required:</span> Your job posting will be reviewed
                by PESO staff before going live. Approval typically takes 1 business day.
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <button type="button" onClick={() => nav(-1)} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? <Loader2 size={16} className="animate-spin"/> : <Save size={16}/>}
              {saving ? "Saving…" : isEdit ? "Update Posting" : "Submit for Review"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
