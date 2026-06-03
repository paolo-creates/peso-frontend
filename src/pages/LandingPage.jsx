import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseIcon, Users, Bell, MessageSquare, BarChart3, Shield, Star, CheckCircle, MapPin, Phone, Mail, ChevronRight } from "lucide-react";
import PublicLayout from "../components/layout/PublicLayout";

const FEATURES = [
  { icon: <BarChart3  size={24}/>, color:"bg-blue-50 dark:bg-blue-900/30 text-gov-blue dark:text-blue-300",    title:"Smart Applicant Ranking",    desc:"AI-powered SBERT matching automatically ranks applicants by skill compatibility so employers find the best fit faster." },
  { icon: <BriefcaseIcon size={24}/>, color:"bg-red-50 dark:bg-red-900/30 text-gov-red dark:text-red-300",       title:"Easy Job Posting",           desc:"Employers and PESO staff can create, manage, and publish job openings in minutes with guided forms." },
  { icon: <Bell       size={24}/>, color:"bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-300", title:"Instant Notifications",      desc:"Real-time alerts for job matches, interview schedules, and PESO announcements via in-app, email, and SMS." },
  { icon: <MessageSquare size={24}/>, color:"bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300", title:"Employer-Applicant Chat",   desc:"Seamless built-in messaging between applicants, employers, and PESO staff throughout the hiring process." },
  { icon: <Shield     size={24}/>, color:"bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300", title:"PESO Management Tools",      desc:"Full administrative control for PESO staff: approve postings, manage users, send announcements, and track activity." },
  { icon: <Users      size={24}/>, color:"bg-pink-50 dark:bg-pink-900/30 text-pink-600 dark:text-pink-300",       title:"Employment Tracking",        desc:"Monitor every stage from application submission to hiring with live status updates and a full audit trail." },
];

const STEPS = [
  { step:"01", title:"Create Your Profile",    desc:"Sign up and complete your profile with your skills, education, and work experience.",   role:"Applicant" },
  { step:"02", title:"Discover Matching Jobs", desc:"Browse job listings or receive automatic notifications when a job matches your skills.",  role:"Applicant" },
  { step:"03", title:"Apply & Get Ranked",     desc:"Submit your application. The system shows employers your compatibility score.",          role:"System"    },
  { step:"04", title:"Interview & Get Hired",  desc:"Shortlisted applicants receive interview invitations and real-time status updates.",    role:"Employer"  },
];

const STATS = [
  { value:"1,200+", label:"Registered Job Seekers" },
  { value:"340+",   label:"Local Employers"         },
  { value:"2,500+", label:"Jobs Filled"             },
  { value:"98%",    label:"Satisfaction Rate"       },
];

export default function LandingPage() {
  return (
    <PublicLayout>
      {/* ── HERO ── */}
      <section className="hero-bg min-h-screen flex items-center relative pt-16">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 glass-card px-4 py-2 text-white/90 text-sm font-medium mb-6">
              <MapPin size={14}/> Municipality of San Rafael, Bulacan
            </div>
            <h1 className="font-display text-5xl lg:text-6xl font-black text-white leading-tight mb-5">
              Bridging Skills<br/>
              <span className="text-gov-gold">to Opportunities</span>
            </h1>
            <p className="text-white/80 text-lg leading-relaxed mb-8 max-w-lg">
              The official Public Employment Service Office platform for San Rafael, Bulacan —
              connecting local job seekers with employers through smart, modern technology.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 bg-white text-gov-blue font-bold px-6 py-3 rounded-xl hover:bg-slate-50 transition-all shadow-lg hover:shadow-xl active:scale-95">
                Find Jobs <ArrowRight size={18}/>
              </Link>
              <a href="#how-it-works" className="inline-flex items-center gap-2 glass-card text-white font-semibold px-6 py-3 hover:bg-white/20 transition-all">
                Learn More <ChevronRight size={18}/>
              </a>
            </div>

            {/* Quick role access */}
            <div className="flex flex-wrap gap-2 mt-6">
              {[
                { to:"/login", label:"I'm a Job Seeker" },
                { to:"/login", label:"I'm an Employer" },
                { to:"/login", label:"PESO Staff Login" },
              ].map(r => (
                <Link key={r.label} to={r.to}
                  className="text-xs text-white/70 hover:text-white border border-white/20 hover:border-white/50 px-3 py-1.5 rounded-full transition-all">
                  {r.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right — floating stats cards */}
          <div className="hidden lg:grid grid-cols-2 gap-4 animate-slide-up">
            {STATS.map(s => (
              <div key={s.label} className="glass-card p-5 text-center">
                <div className="font-display text-3xl font-black text-white">{s.value}</div>
                <div className="text-white/70 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Wave bottom */}
        <div className="wave-bottom">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="dark:hidden">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="#f8fafc"/>
          </svg>
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="hidden dark:block">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="#0f172a"/>
          </svg>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="about" className="py-24 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-xs font-bold text-gov-blue uppercase tracking-widest">Why PESO Online?</span>
            <h2 className="font-display text-3xl lg:text-4xl font-black text-slate-800 dark:text-slate-100 mt-2">
              Everything You Need to<br/><span className="text-gov-blue">Get Hired or Hire</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl mx-auto">
              A complete digital employment platform purpose-built for the Municipality of San Rafael.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="card hover:shadow-md transition-all hover:-translate-y-1 group">
                <div className={`inline-flex p-3 rounded-xl ${f.color} mb-4`}>{f.icon}</div>
                <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-gov-blue transition-colors">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-xs font-bold text-gov-red uppercase tracking-widest">Process</span>
            <h2 className="font-display text-3xl lg:text-4xl font-black text-slate-800 dark:text-slate-100 mt-2">
              How It Works
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((s, i) => (
              <div key={s.step} className="relative">
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-1/2 w-full h-0.5 bg-gradient-to-r from-peso-blue/30 to-peso-red/30"/>
                )}
                <div className="relative text-center">
                  <div className="inline-flex w-12 h-12 rounded-2xl bg-hero-gradient items-center justify-center text-white font-black font-mono text-sm mb-4 shadow-lg">
                    {s.step}
                  </div>
                  <span className={`block text-xs font-bold mb-2 px-2.5 py-0.5 rounded-full inline-flex ${
                    s.role === "Applicant" ? "bg-blue-50 text-gov-blue dark:bg-blue-900/30 dark:text-blue-300" :
                    s.role === "Employer"  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" :
                    "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                  }`}>{s.role}</span>
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 mt-2 mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="py-20 hero-bg relative overflow-hidden">
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-black text-white mb-4">
            Ready to Find Your Next Opportunity?
          </h2>
          <p className="text-white/80 mb-8">
            Join thousands of San Rafael residents who have already found meaningful employment through PESO.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/register?role=applicant" className="inline-flex items-center gap-2 bg-white text-gov-blue font-bold px-7 py-3 rounded-xl hover:bg-slate-50 shadow-lg transition-all">
              <Users size={18}/> Register as Job Seeker
            </Link>
            <Link to="/register?role=employer" className="inline-flex items-center gap-2 glass-card text-white font-semibold px-7 py-3 hover:bg-white/20 transition-all">
              <BriefcaseIcon size={18}/> Post Jobs as Employer
            </Link>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-gov-blue uppercase tracking-widest">Get in Touch</span>
            <h2 className="font-display text-3xl font-black text-slate-800 dark:text-slate-100 mt-2">Contact PESO San Rafael</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon:<MapPin size={22}/>, label:"Address",  value:"Municipal Hall, San Rafael, Bulacan 3008", color:"text-gov-red" },
              { icon:<Phone  size={22}/>, label:"Phone",    value:"(044) 760-0000 local 123",               color:"text-gov-blue" },
              { icon:<Mail   size={22}/>, label:"Email",    value:"peso@sanrafael.gov.ph",                   color:"text-emerald-600" },
            ].map(c => (
              <div key={c.label} className="card text-center">
                <div className={`inline-flex p-3 rounded-xl bg-slate-100 dark:bg-slate-700 ${c.color} mb-3`}>{c.icon}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">{c.label}</p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{c.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-gov-blue flex items-center justify-center text-white font-black text-sm">P</div>
                <span className="text-white font-bold font-display">PESO San Rafael</span>
              </div>
              <p className="text-sm leading-relaxed">Public Employment Service Office — Municipality of San Rafael, Bulacan.</p>
            </div>
            {[
              { title:"For Job Seekers", links:["Find Jobs","Create Profile","Track Applications","Job Alerts"] },
              { title:"For Employers",   links:["Post a Job","Manage Postings","View Applicants","Company Profile"] },
              { title:"Quick Links",     links:["About PESO","How It Works","Privacy Policy","Terms of Service"] },
            ].map(col => (
              <div key={col.title}>
                <h4 className="text-white font-semibold text-sm mb-3">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map(l => (
                    <li key={l}><a href="#" className="text-sm hover:text-white transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-800 pt-6 text-center text-xs">
            © {new Date().getFullYear()} PESO San Rafael, Bulacan. All rights reserved. | Republic of the Philippines
          </div>
        </div>
      </footer>
    </PublicLayout>
  );
}
