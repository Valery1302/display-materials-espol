export default function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 animate-pulse">
      <div className="h-4 w-48 bg-slate-200 rounded" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="h-14 w-full bg-slate-100 border border-slate-200/70 rounded-xl"
          />
        ))}
      </div>
    </div>
  );
}