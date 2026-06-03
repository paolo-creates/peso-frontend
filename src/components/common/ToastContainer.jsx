import { useNotif } from "../../context/NotifContext";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

const ICONS = {
  success: <CheckCircle size={18} className="text-emerald-500" />,
  error:   <AlertCircle  size={18} className="text-red-500" />,
  info:    <Info         size={18} className="text-blue-500" />,
};

export default function ToastContainer() {
  const { toasts } = useNotif();
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto animate-slide-up card shadow-lg flex items-center gap-3 py-3 px-4 min-w-[280px] max-w-sm">
          {ICONS[t.type] || ICONS.info}
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{t.msg}</p>
        </div>
      ))}
    </div>
  );
}
