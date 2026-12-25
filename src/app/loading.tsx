export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman"
      className="max-w-5xl mx-auto p-4 sm:p-6 space-y-4 animate-pulse"
    >
      {/* Header skeleton */}
      <div className="flex items-center justify-between gap-3">
        <div className="h-6 w-40 rounded-xl bg-sky-200/60 dark:bg-slate-800" />
        <div className="h-9 w-24 rounded-2xl bg-gradient-to-r from-[#3D7ABA]/25 to-[#20B5E8]/25 dark:from-[#3D7ABA]/20 dark:to-[#20B5E8]/20 shrink-0" />
      </div>

      {/* Hero banner skeleton */}
      <div className="rounded-3xl bg-gradient-to-r from-[#3D7ABA]/20 to-[#20B5E8]/20 dark:from-[#3D7ABA]/15 dark:to-[#20B5E8]/15 border border-sky-100 dark:border-slate-800 p-4 space-y-2.5">
        <div className="h-5 w-48 rounded-lg bg-white/70 dark:bg-slate-700/70" />
        <div className="h-3.5 w-64 max-w-full rounded-lg bg-white/55 dark:bg-slate-700/50" />
        <div className="pt-2 border-t border-white/40 dark:border-slate-700/60 flex items-center justify-between gap-3">
          <div className="h-3 w-36 rounded-md bg-white/55 dark:bg-slate-700/50" />
          <div className="h-3 w-20 rounded-md bg-white/55 dark:bg-slate-700/50" />
        </div>
      </div>

      {/* Stat grid skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 p-3.5 space-y-2 shadow-sm"
          >
            <div className="h-3 w-20 rounded-md bg-sky-100/90 dark:bg-slate-800" />
            <div className="h-6 w-12 rounded-lg bg-sky-200/60 dark:bg-slate-700" />
          </div>
        ))}
      </div>

      {/* Content cards skeleton */}
      <div className="space-y-2.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 p-4 flex items-center justify-between gap-3 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-sky-100/90 dark:bg-slate-800 shrink-0" />
              <div className="space-y-2 min-w-0 flex-1">
                <div className="h-3.5 w-2/5 max-w-[200px] rounded-md bg-sky-200/60 dark:bg-slate-700" />
                <div className="h-3 w-3/5 max-w-[280px] rounded-md bg-sky-100/90 dark:bg-slate-800" />
              </div>
            </div>
            <div className="h-7 w-16 rounded-xl bg-sky-100/90 dark:bg-slate-800 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
