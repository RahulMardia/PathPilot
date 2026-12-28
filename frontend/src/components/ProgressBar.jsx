import { formatPercent } from '../utils/format.js';

export function ProgressBar({ label, completed, total }) {
  const percent = formatPercent(completed, total);

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-[#0F172A]">{label}</span>
        <span className="text-xs font-medium text-[#64748B]">
          {completed} / {total} ({percent}%)
        </span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={`${label} progress`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-[#10B981] transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
