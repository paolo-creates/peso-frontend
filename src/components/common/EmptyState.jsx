import { SearchX, BriefcaseIcon, InboxIcon, Users } from "lucide-react";

const ICONS = {
  jobs:     <BriefcaseIcon size={40} className="text-slate-300 dark:text-slate-600"/>,
  inbox:    <InboxIcon     size={40} className="text-slate-300 dark:text-slate-600"/>,
  search:   <SearchX      size={40} className="text-slate-300 dark:text-slate-600"/>,
  users:    <Users         size={40} className="text-slate-300 dark:text-slate-600"/>,
};

export default function EmptyState({ icon = "inbox", title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4">{ICONS[icon] || ICONS.inbox}</div>
      <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-1">{title || "Nothing here yet"}</h3>
      <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs">{desc || "Check back later."}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
