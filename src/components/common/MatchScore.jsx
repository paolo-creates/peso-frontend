export default function MatchScore({ score, size = "md" }) {
  const color = score >= 75 ? "bg-emerald-500" : score >= 50 ? "bg-yellow-500" : "bg-red-400";
  const textColor = score >= 75 ? "text-emerald-600 dark:text-emerald-400" : score >= 50 ? "text-yellow-600 dark:text-yellow-400" : "text-red-500";
  const label = score >= 75 ? "Excellent Match" : score >= 50 ? "Good Match" : "Low Match";

  if (size === "sm") return (
    <span className={`badge ${score >= 75 ? "badge-active" : score >= 50 ? "badge-pending" : "badge-closed"}`}>
      {score}% match
    </span>
  );

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">Match Score</span>
        <span className={`font-bold ${textColor}`}>{score}% — {label}</span>
      </div>
      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full progress-animated ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}
