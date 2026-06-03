import { useState, useEffect } from "react";
import { Camera, Plus, X, Save, CheckCircle, Loader2 } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { SkeletonCard } from "../../components/common/Skeletons";
import { useAuth } from "../../context/AuthContext";
import { useNotif } from "../../context/NotifContext";
import userService from "../../services/userService";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { addToast } = useNotif();

  const [profile,   setProfile]   = useState(null);
  const [skills,    setSkills]    = useState([]);
  const [education, setEducation] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [skillInput,setSkillInput]= useState("");
  const [form, setForm] = useState({
    first_name:"", last_name:"", email:"", phone:"",
    address:"", bio:"", is_looking_for_work: true,
  });

  // Load profile data from backend
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      userService.getProfile(),
      userService.getSkills(),
      userService.getEducation(),
    ]).then(([p, s, e]) => {
      if (cancelled) return;
      setProfile(p);
      setForm({
        first_name: p.first_name || "",
        last_name:  p.last_name  || "",
        email:      p.email      || "",
        phone:      p.phone      || "",
        address:    p.address    || "",
        bio:        p.bio        || "",
        is_looking_for_work: p.is_looking_for_work ?? true,
      });
      setSkills(Array.isArray(s) ? s : (s?.results || []));
      setEducation(Array.isArray(e) ? e : (e?.results || []));
    }).catch(() => {
      addToast("Failed to load profile.", "error");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await userService.updateProfile(form);
      updateUser({ first_name: updated.first_name, last_name: updated.last_name });
      addToast("Profile saved successfully!", "success");
    } catch (err) {
      addToast(err.response?.data?.detail || "Failed to save profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await userService.uploadAvatar(file);
      updateUser({ avatar: result.avatar });
      addToast("Profile picture updated!", "success");
    } catch { addToast("Failed to upload picture.", "error"); }
  };

  const handleResumeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await userService.uploadResume(file);
      addToast("Resume uploaded!", "success");
    } catch { addToast("Failed to upload resume.", "error"); }
  };

  const addSkill = async (name) => {
    if (!name.trim() || skills.find(s => s.name?.toLowerCase() === name.toLowerCase())) return;
    try {
      const newSkill = await userService.addSkill(name.trim());
      setSkills(s => [...s, newSkill]);
      setSkillInput("");
    } catch { addToast("Failed to add skill.", "error"); }
  };

  const removeSkill = async (id) => {
    try {
      await userService.removeSkill(id);
      setSkills(s => s.filter(x => x.id !== id));
    } catch { addToast("Failed to remove skill.", "error"); }
  };

  if (loading) return (
    <DashboardLayout>
      <div className="grid lg:grid-cols-3 gap-6">
        <div><SkeletonCard/></div>
        <div className="lg:col-span-2 space-y-4"><SkeletonCard/><SkeletonCard/><SkeletonCard/></div>
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-black text-slate-800 dark:text-slate-100">My Profile</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Manage your personal information and skills</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin"/> : <Save size={16}/>}
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-4">
          <div className="card text-center">
            <div className="relative inline-block mb-4">
              {profile?.avatar
                ? <img src={profile.avatar} alt="avatar" className="w-24 h-24 rounded-2xl object-cover mx-auto"/>
                : <div className="w-24 h-24 rounded-2xl bg-gov-blue flex items-center justify-center text-white text-3xl font-black mx-auto">
                    {form.first_name?.[0] || user?.first_name?.[0] || "U"}
                  </div>
              }
              <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-white dark:bg-slate-700 rounded-lg shadow border border-slate-200 dark:border-slate-600 flex items-center justify-center hover:bg-slate-50 cursor-pointer">
                <Camera size={14} className="text-slate-600 dark:text-slate-300"/>
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange}/>
              </label>
            </div>
            <h2 className="font-bold text-slate-800 dark:text-slate-100">
              {form.first_name} {form.last_name}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{form.email}</p>

            <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <label className="flex items-center gap-2 cursor-pointer justify-center">
                <input type="checkbox" className="rounded" checked={form.is_looking_for_work}
                  onChange={e => update("is_looking_for_work", e.target.checked)}/>
                <span className="text-xs font-semibold text-gov-blue dark:text-blue-300">Open to Work</span>
              </label>
              <p className="text-[10px] text-slate-400 mt-1">Enables auto job-match notifications</p>
            </div>
          </div>

          {/* Resume */}
          <div className="card">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-3">Resume / CV</h3>
            {profile?.resume && (
              <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg mb-3 text-xs">
                <CheckCircle size={13} className="text-emerald-500"/>
                <span className="text-emerald-700 dark:text-emerald-300 truncate">Resume uploaded</span>
              </div>
            )}
            <label className="block border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-4 text-center cursor-pointer hover:border-gov-blue transition-colors">
              <p className="text-xs text-slate-400 mb-2">PDF or DOC (max 5MB)</p>
              <span className="btn-secondary text-xs py-1.5 px-3 inline-flex">
                {profile?.resume ? "Replace Resume" : "Upload Resume"}
              </span>
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeChange}/>
            </label>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Personal Info */}
          <div className="card">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Personal Information</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { k:"first_name", label:"First Name",  ph:"Maria" },
                { k:"last_name",  label:"Last Name",   ph:"Santos" },
                { k:"email",      label:"Email",       ph:"you@email.com", type:"email" },
                { k:"phone",      label:"Phone",       ph:"09XXXXXXXXX" },
              ].map(f => (
                <div key={f.k}>
                  <label className="label">{f.label}</label>
                  <input className="input" type={f.type || "text"} value={form[f.k]}
                    onChange={e => update(f.k, e.target.value)} placeholder={f.ph}/>
                </div>
              ))}
              <div className="col-span-2">
                <label className="label">Address</label>
                <input className="input" value={form.address} onChange={e => update("address", e.target.value)}
                  placeholder="San Rafael, Bulacan"/>
              </div>
              <div className="col-span-2">
                <label className="label">Professional Summary</label>
                <textarea className="input resize-none" rows={3} value={form.bio}
                  onChange={e => update("bio", e.target.value)}
                  placeholder="Brief description of your skills and career goals…"/>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="card">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Skills</h3>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {skills.map(s => (
                  <span key={s.id}
                    className="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/30 text-gov-blue dark:text-blue-300 text-xs font-semibold px-3 py-1.5 rounded-full">
                    {s.name || s}
                    <button onClick={() => removeSkill(s.id)}
                      className="hover:text-gov-red transition-colors"><X size={11}/></button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input className="input flex-1 text-sm" placeholder="Add a skill and press Enter…"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSkill(skillInput); } }}/>
              <button onClick={() => addSkill(skillInput)} className="btn-primary px-3 py-2">
                <Plus size={15}/>
              </button>
            </div>
          </div>

          {/* Education */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100">Education</h3>
              <button className="btn-secondary text-xs py-1.5 px-3"><Plus size={12}/> Add</button>
            </div>
            {education.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-4 text-center">
                <p className="text-sm text-slate-400">No education records added yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {education.map(e => (
                  <div key={e.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    <CheckCircle size={15} className="text-emerald-500 mt-0.5"/>
                    <div>
                      <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{e.degree} in {e.field_of_study}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{e.school} • {e.year_start}–{e.year_end || "Present"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
