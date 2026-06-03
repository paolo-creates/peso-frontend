export function SkeletonCard() {
  return (
    <div className="card space-y-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <div className="skeleton h-4 w-3/4"/>
          <div className="skeleton h-3 w-1/2"/>
        </div>
        <div className="skeleton h-6 w-16 rounded-full"/>
      </div>
      <div className="skeleton h-3 w-1/4 rounded-full"/>
      <div className="grid grid-cols-2 gap-2">
        <div className="skeleton h-3 w-full"/>
        <div className="skeleton h-3 w-full"/>
      </div>
      <div className="skeleton h-2 w-full rounded-full"/>
    </div>
  );
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div className="space-y-3">
      {Array.from({length: rows}).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3">
          <div className="skeleton h-8 w-8 rounded-full"/>
          <div className="flex-1 space-y-1.5">
            <div className="skeleton h-3 w-1/3"/>
            <div className="skeleton h-2.5 w-1/4"/>
          </div>
          <div className="skeleton h-6 w-20 rounded-full"/>
          <div className="skeleton h-8 w-16 rounded-lg"/>
        </div>
      ))}
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="card flex items-center gap-4">
      <div className="skeleton h-12 w-12 rounded-xl"/>
      <div className="space-y-2 flex-1">
        <div className="skeleton h-3 w-1/2"/>
        <div className="skeleton h-6 w-1/3"/>
      </div>
    </div>
  );
}
