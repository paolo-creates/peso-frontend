import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({ icon, label, value, change, changeLabel, color = "blue" }) {
  const colors = {
    blue:  { bg: "bg-blue-50 dark:bg-blue-900/20",  icon: "text-gov-blue dark:text-blue-400"    },
    red:   { bg: "bg-red-50 dark:bg-red-900/20",    icon: "text-gov-red dark:text-red-400"       },
    green: { bg: "bg-emerald-50 dark:bg-emerald-900/20", icon: "text-emerald-600 dark:text-emerald-400" },
    gold:  { bg: "bg-yellow-50 dark:bg-yellow-900/20",   icon: "text-yellow-600 dark:text-yellow-400"  },
  };
  const c = colors[color] || colors.blue;

  return (
    <div className="card flex items-center gap-4">
      <div className={`p-3 rounded-xl ${c.bg} flex-shrink-0`}>
        <span className={c.icon}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-800 dark:text-slate-100 leading-tight">{value}</p>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs mt-0.5 ${change >= 0 ? "text-emerald-600" : "text-red-500"}`}>
            {change >= 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
            <span>{change >= 0 ? "+" : ""}{change} {changeLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
}
