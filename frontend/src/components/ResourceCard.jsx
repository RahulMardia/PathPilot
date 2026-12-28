import { isSafeHttpUrl } from '../utils/validation.js';
import { PROGRESS_STATUSES } from '../constants/index.js';

const DOMAIN_BADGE_STYLES = {
  DSA: 'bg-indigo-50 text-[#4F46E5] border-indigo-100',
  'Web Development': 'bg-sky-50 text-sky-700 border-sky-100',
  'AI/ML': 'bg-violet-50 text-violet-700 border-violet-100',
};

const DIFFICULTY_BADGE_STYLES = {
  Beginner: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Intermediate: 'bg-amber-50 text-amber-800 border-amber-200',
  Advanced: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function ResourceCard({ resource, onToggleStatus, isUpdating }) {
  const isCompleted = resource.status === PROGRESS_STATUSES.COMPLETED;
  const safeUrl = isSafeHttpUrl(resource.url);

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-xl border bg-[#FFFFFF] p-5 shadow-sm transition-shadow hover:shadow-md ${
        isCompleted ? 'border-emerald-200 ring-1 ring-emerald-100' : 'border-slate-200'
      }`}
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                DOMAIN_BADGE_STYLES[resource.domain] || 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {resource.domain}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                DIFFICULTY_BADGE_STYLES[resource.difficulty] || 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {resource.difficulty}
            </span>
          </div>

          <span className="text-xs font-medium text-[#64748B]">
            {resource.resourceType}
          </span>
        </div>

        <h3 className="text-base font-semibold leading-snug text-[#0F172A]">
          {resource.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#64748B]">
          {resource.description}
        </p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              <svg className="h-3.5 w-3.5 text-[#10B981]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Completed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#64748B]">
              <span className="h-2 w-2 rounded-full bg-slate-400" aria-hidden="true" />
              Pending
            </span>
          )}

          {safeUrl && (
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#4F46E5] transition-colors hover:text-[#4338CA] hover:underline"
            >
              Open link
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M14 3h7v7" />
                <path d="M10 14L21 3" />
                <path d="M21 14v6a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1h6" />
              </svg>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleStatus(resource)}
          disabled={isUpdating}
          className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            isCompleted
              ? 'border border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:bg-slate-100'
              : 'bg-[#10B981] text-white hover:bg-[#059669]'
          }`}
        >
          {isCompleted ? (
            'Mark pending'
          ) : (
            <>
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Mark completed
            </>
          )}
        </button>
      </div>
    </article>
  );
}
