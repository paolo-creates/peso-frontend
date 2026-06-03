import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, BriefcaseIcon, FileText, User, Bell, MessageSquare,
  Settings, LogOut, ChevronLeft, ChevronRight, Users, ShieldCheck,
  PlusCircle, BarChart3, Megaphone, BookmarkCheck, Building2
} from "lucide-react";
import PesoLogo from "../common/PesoLogo";
import { useAuth } from "../../context/AuthContext";
import { useNotif } from "../../context/NotifContext";
import NotificationDropdown from "../common/NotificationDropdown";
import ThemeToggle from "../common/ThemeToggle";
import { USER_ROLE_LABELS, USER_ROLE_COLORS } from "../../utils/constants";
import clsx from "clsx";

const NAV_CONFIGS = {
  applicant: [
    { icon: <LayoutDashboard size={17}/>, label:"Dashboard",     path:"/applicant"              },
    { icon: <User            size={17}/>, label:"My Profile",    path:"/applicant/profile"      },
    { icon: <BriefcaseIcon   size={17}/>, label:"Browse Jobs",   path:"/applicant/jobs"         },
    { icon: <BookmarkCheck   size={17}/>, label:"Saved Jobs",    path:"/applicant/saved"        },
    { icon: <FileText        size={17}/>, label:"Applications",  path:"/applicant/applications" },
    { icon: <Bell            size={17}/>, label:"Notifications", path:"/notifications"          },
    { icon: <MessageSquare   size={17}/>, label:"Messages",      path:"/chat"                   },
  ],
  employer: [
    { icon: <LayoutDashboard size={17}/>, label:"Dashboard",     path:"/employer"               },
    { icon: <PlusCircle      size={17}/>, label:"Post a Job",    path:"/employer/jobs/new"      },
    { icon: <BriefcaseIcon   size={17}/>, label:"My Job Posts",  path:"/employer/jobs"          },
    { icon: <Users           size={17}/>, label:"Applicants",    path:"/employer/applicants"    },
    { icon: <Bell            size={17}/>, label:"Notifications", path:"/notifications"          },
    { icon: <MessageSquare   size={17}/>, label:"Messages",      path:"/chat"                   },
    { icon: <Building2       size={17}/>, label:"Company",       path:"/employer/company"       },
  ],
  employee: [
    { icon: <LayoutDashboard size={17}/>, label:"Dashboard",     path:"/peso"                   },
    { icon: <BriefcaseIcon   size={17}/>, label:"Job Postings",  path:"/peso/jobs"              },
    { icon: <FileText        size={17}/>, label:"Applications",  path:"/peso/applications"      },
    { icon: <Users           size={17}/>, label:"Users",         path:"/peso/users"             },
    { icon: <Bell            size={17}/>, label:"Notifications", path:"/notifications"          },
    { icon: <MessageSquare   size={17}/>, label:"Messages",      path:"/chat"                   },
  ],
  admin: [
    { icon: <LayoutDashboard size={17}/>, label:"Dashboard",     path:"/admin"                  },
    { icon: <BriefcaseIcon   size={17}/>, label:"Job Postings",  path:"/admin/jobs"             },
    { icon: <Users           size={17}/>, label:"Users",         path:"/admin/users"            },
    { icon: <ShieldCheck     size={17}/>, label:"Approvals",     path:"/admin/approvals"        },
    { icon: <Megaphone       size={17}/>, label:"Announcements", path:"/admin/announcements"    },
    { icon: <BarChart3       size={17}/>, label:"Analytics",     path:"/admin/analytics"        },
    { icon: <Bell            size={17}/>, label:"Notifications", path:"/notifications"          },
    { icon: <MessageSquare   size={17}/>, label:"Messages",      path:"/chat"                   },
  ],
};

export default function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const { unread }       = useNotif();
  const nav              = useNavigate();
  const navItems         = NAV_CONFIGS[user?.role] || [];

  const handleLogout = async () => { await logout(); nav("/"); };

  const firstName  = user?.first_name || user?.name?.split(" ")[0] || "User";
  const roleLabel  = USER_ROLE_LABELS[user?.role] || user?.role;
  const roleColor  = USER_ROLE_COLORS[user?.role] || "";

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#0a1628] overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className={clsx(
        "sidebar-dark flex flex-col border-r border-white/5 transition-all duration-300 flex-shrink-0",
        collapsed ? "w-16" : "w-60"
      )}>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-white/5">
          {!collapsed && <PesoLogo size="sm" white/>}
          <button onClick={() => setCollapsed(c => !c)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 transition-colors ml-auto">
            {collapsed ? <ChevronRight size={15}/> : <ChevronLeft size={15}/>}
          </button>
        </div>

        {/* User info */}
        {!collapsed && (
          <div className="px-4 py-3 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-gov-blue flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {firstName[0]}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{firstName}</p>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${roleColor}`}>
                  {roleLabel}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {navItems.map(item => (
            <NavLink
              key={item.path} to={item.path}
              end={item.path.split("/").length <= 2}
              className={({ isActive }) => clsx(
                "sidebar-link",
                isActive && "active",
                collapsed && "justify-center px-2"
              )}>
              <span className="relative flex-shrink-0">
                {item.icon}
                {item.label === "Notifications" && unread > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-gov-red rounded-full"/>
                )}
              </span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="p-2 border-t border-white/5 space-y-0.5">
          <button
            className={clsx("sidebar-link w-full", collapsed && "justify-center px-2")}>
            <Settings size={17}/>
            {!collapsed && <span>Settings</span>}
          </button>
          <button onClick={handleLogout}
            className={clsx(
              "sidebar-link w-full text-red-400 hover:bg-red-900/20 hover:text-red-300",
              collapsed && "justify-center px-2"
            )}>
            <LogOut size={17}/>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-white dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between px-6 flex-shrink-0">
          <div/>
          <div className="flex items-center gap-2">
            <ThemeToggle/>
            <NotificationDropdown/>
            <div className="w-8 h-8 rounded-lg bg-gov-blue flex items-center justify-center text-white font-bold text-sm">
              {firstName[0]}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
