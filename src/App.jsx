import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider }  from "./context/ThemeContext";
import { AuthProvider }   from "./context/AuthContext";
import { NotifProvider }  from "./context/NotifContext";
import { RequireAuth, RequireRole, RedirectIfAuth } from "./router/Guards";
import ToastContainer     from "./components/common/ToastContainer";

// Public
import LandingPage        from "./pages/LandingPage";
import LoginPage          from "./pages/auth/LoginPage";
import RegisterPage       from "./pages/auth/RegisterPage";

// Shared (logged-in users)
import NotificationsPage  from "./pages/NotificationsPage";
import ChatPage           from "./pages/ChatPage";
import JobDetailPage      from "./pages/applicant/JobDetailPage";

// Applicant
import ApplicantDashboard from "./pages/applicant/ApplicantDashboard";
import JobsPage           from "./pages/applicant/JobsPage";
import ApplicationsPage   from "./pages/applicant/ApplicationsPage";
import ProfilePage        from "./pages/applicant/ProfilePage";

// Employer
import EmployerDashboard  from "./pages/employer/EmployerDashboard";
import EmployerJobsPage   from "./pages/employer/EmployerJobsPage";
import PostJobPage        from "./pages/employer/PostJobPage";
import ApplicantsPage     from "./pages/employer/ApplicantsPage";

// PESO Staff
import PESODashboard      from "./pages/peso/PESODashboard";

// Admin
import AdminDashboard     from "./pages/admin/AdminDashboard";
import UsersPage          from "./pages/admin/UsersPage";
import ApprovalsPage      from "./pages/admin/ApprovalsPage";
import AnnouncementsPage  from "./pages/admin/AnnouncementsPage";
import AnalyticsPage      from "./pages/admin/AnalyticsPage";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotifProvider>
          <ToastContainer/>
          <Routes>
            {/* ── Public ── */}
            <Route path="/"         element={<LandingPage/>}/>
            <Route path="/login"    element={<RedirectIfAuth><LoginPage/></RedirectIfAuth>}/>
            <Route path="/register" element={<RedirectIfAuth><RegisterPage/></RedirectIfAuth>}/>

            {/* ── Shared (requires login) ── */}
            <Route path="/notifications" element={<RequireAuth><NotificationsPage/></RequireAuth>}/>
            <Route path="/chat"          element={<RequireAuth><ChatPage/></RequireAuth>}/>
            <Route path="/jobs/:id"      element={<RequireAuth><JobDetailPage/></RequireAuth>}/>

            {/* ── Applicant ── */}
            <Route path="/applicant"              element={<RequireRole roles={["applicant"]}><ApplicantDashboard/></RequireRole>}/>
            <Route path="/applicant/profile"      element={<RequireRole roles={["applicant"]}><ProfilePage/></RequireRole>}/>
            <Route path="/applicant/jobs"         element={<RequireRole roles={["applicant"]}><JobsPage/></RequireRole>}/>
            <Route path="/applicant/saved"        element={<RequireRole roles={["applicant"]}><JobsPage/></RequireRole>}/>
            <Route path="/applicant/applications" element={<RequireRole roles={["applicant"]}><ApplicationsPage/></RequireRole>}/>

            {/* ── Employer ── */}
            <Route path="/employer"                   element={<RequireRole roles={["employer"]}><EmployerDashboard/></RequireRole>}/>
            <Route path="/employer/jobs"              element={<RequireRole roles={["employer"]}><EmployerJobsPage/></RequireRole>}/>
            <Route path="/employer/jobs/new"          element={<RequireRole roles={["employer","employee","admin"]}><PostJobPage/></RequireRole>}/>
            <Route path="/employer/jobs/:id/edit"     element={<RequireRole roles={["employer","employee","admin"]}><PostJobPage/></RequireRole>}/>
            <Route path="/employer/applicants"        element={<RequireRole roles={["employer","employee","admin"]}><ApplicantsPage/></RequireRole>}/>
            <Route path="/employer/company"           element={<RequireRole roles={["employer"]}><EmployerDashboard/></RequireRole>}/>

            {/* ── PESO Employee ── */}
            <Route path="/peso"              element={<RequireRole roles={["employee","admin"]}><PESODashboard/></RequireRole>}/>
            <Route path="/peso/jobs"         element={<RequireRole roles={["employee","admin"]}><EmployerJobsPage/></RequireRole>}/>
            <Route path="/peso/applications" element={<RequireRole roles={["employee","admin"]}><ApplicationsPage/></RequireRole>}/>
            <Route path="/peso/users"        element={<RequireRole roles={["employee","admin"]}><UsersPage/></RequireRole>}/>

            {/* ── Admin ── */}
            <Route path="/admin"               element={<RequireRole roles={["admin"]}><AdminDashboard/></RequireRole>}/>
            <Route path="/admin/users"         element={<RequireRole roles={["admin"]}><UsersPage/></RequireRole>}/>
            <Route path="/admin/jobs"          element={<RequireRole roles={["admin"]}><EmployerJobsPage/></RequireRole>}/>
            <Route path="/admin/approvals"     element={<RequireRole roles={["admin"]}><ApprovalsPage/></RequireRole>}/>
            <Route path="/admin/announcements" element={<RequireRole roles={["admin"]}><AnnouncementsPage/></RequireRole>}/>
            <Route path="/admin/analytics"     element={<RequireRole roles={["admin"]}><AnalyticsPage/></RequireRole>}/>

            {/* ── Fallback ── */}
            <Route path="*" element={<Navigate to="/" replace/>}/>
          </Routes>
        </NotifProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
