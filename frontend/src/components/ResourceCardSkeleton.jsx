export function ResourceCardSkeleton() {
  return (
    <div
      className="flex h-full animate-pulse flex-col justify-between rounded-xl border border-slate-200 bg-[#FFFFFF] p-5 shadow-sm"
      aria-hidden="true"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <div className="h-5 w-16 rounded-full bg-slate-200" />
            <div className="h-5 w-20 rounded-full bg-slate-200" />
          </div>
          <div className="h-4 w-14 rounded bg-slate-200" />
        </div>
        <div className="h-5 w-4/5 rounded bg-slate-200" />
        <div className="mt-3 space-y-2">
          <div className="h-3.5 w-full rounded bg-slate-100" />
          <div className="h-3.5 w-11/12 rounded bg-slate-100" />
          <div className="h-3.5 w-2/3 rounded bg-slate-100" />
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="h-6 w-20 rounded-full bg-slate-200" />
          <div className="h-4 w-16 rounded bg-slate-200" />
        </div>
        <div className="h-9 w-full rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}
