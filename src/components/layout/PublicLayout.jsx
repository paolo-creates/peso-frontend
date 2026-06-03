import PublicNavbar from "./PublicNavbar";

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <PublicNavbar />
      {children}
    </div>
  );
}
