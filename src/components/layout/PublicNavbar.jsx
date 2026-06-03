import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import PesoLogo from "../common/PesoLogo";
import ThemeToggle from "../common/ThemeToggle";
import { useAuth } from "../../context/AuthContext";

const NAV_LINKS = [
  { label: "Home",         href: "/" },
  { label: "About",        href: "#about" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Contact",      href: "#contact" },
];

export default function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const dashboardPath = () => {
    if (!user) return "/login";
    const paths = { applicant: "/applicant", employer: "/employer", employee: "/peso", admin: "/admin" };
    return paths[user.role] || "/login";
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? "bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-sm border-b border-slate-200 dark:border-slate-800" : "bg-transparent"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <PesoLogo white={!scrolled} />

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(l => (
              <a key={l.label} href={l.href}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all hover:bg-white/10 ${
                  scrolled ? "text-slate-600 dark:text-slate-300 hover:text-gov-blue hover:bg-slate-50 dark:hover:bg-slate-800" : "text-white/90 hover:text-white"
                }`}>
                {l.label}
              </a>
            ))}
          </div>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <button onClick={() => nav(dashboardPath())} className="btn-primary text-sm py-2">
                My Dashboard
              </button>
            ) : (
              <>
                <Link to="/login" className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  scrolled ? "text-slate-600 dark:text-slate-300 hover:text-gov-blue" : "text-white/90 hover:text-white"
                }`}>Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => setMobileOpen(o => !o)}
              className={`p-2 rounded-xl ${scrolled ? "text-slate-700 dark:text-slate-200" : "text-white"}`}>
              {mobileOpen ? <X size={22}/> : <Menu size={22}/>}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-4 py-4 space-y-1 animate-slide-up">
          {NAV_LINKS.map(l => (
            <a key={l.label} href={l.href} onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
              {l.label}
            </a>
          ))}
          <div className="flex gap-2 pt-2">
            <Link to="/login" className="flex-1 btn-secondary justify-center text-sm py-2">Login</Link>
            <Link to="/register" className="flex-1 btn-primary justify-center text-sm py-2">Sign Up</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
