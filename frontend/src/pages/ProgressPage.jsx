import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DOMAINS, DIFFICULTIES } from '../constants/index.js';
import { fetchProgressSummary } from '../api/progressApi.js';
import { formatDate, formatPercent } from '../utils/format.js';
import { isSafeHttpUrl } from '../utils/validation.js';
import { Navbar } from '../components/Navbar.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';

export function ProgressPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSummary() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProgressSummary(controller.signal);
        setSummary(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load your progress summary.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSummary();
    return () => controller.abort();
  }, [reloadTick]);

  const overallPercent = summary
    ? formatPercent(summary.completed, summary.total)
    : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              My Progress
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Track your completed resources across every domain and difficulty level.
            </p>
          </div>
          <Link
            to="/resources"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4338CA]"
          >
            Browse resources
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <h2 className="text-sm font-semibold text-red-900">
                Could not load progress summary
              </h2>
              <p className="mt-0.5 text-sm text-red-800">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setReloadTick((tick) => tick + 1)}
              className="cursor-pointer rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="space-y-6 animate-pulse" aria-label="Loading progress">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-28 rounded-xl border border-slate-200 bg-[#FFFFFF] p-5" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="h-56 rounded-xl border border-slate-200 bg-[#FFFFFF] p-6" />
              <div className="h-56 rounded-xl border border-slate-200 bg-[#FFFFFF] p-6" />
            </div>
          </div>
        )}

        {!loading && !error && summary && (
          <>
            <section
              aria-label="Progress totals"
              className="grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
              <div className="rounded-xl border border-emerald-200 bg-[#FFFFFF] p-5 shadow-sm">
                <p className="text-sm font-medium text-[#64748B]">Completed</p>
                <p className="mt-2 text-3xl font-bold text-[#10B981]">
                  {summary.completed}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {overallPercent}% of all resources
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-5 shadow-sm">
                <p className="text-sm font-medium text-[#64748B]">Pending</p>
                <p className="mt-2 text-3xl font-bold text-[#0F172A]">
                  {summary.pending}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Remaining to complete
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-5 shadow-sm">
                <p className="text-sm font-medium text-[#64748B]">Total resources</p>
                <p className="mt-2 text-3xl font-bold text-[#4F46E5]">
                  {summary.total}
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-[#0F172A]">By domain</h2>
                <p className="mt-0.5 text-sm text-[#64748B]">
                  Your completion across each subject area.
                </p>
                <div className="mt-5 space-y-5">
                  {DOMAINS.map((domain) => {
                    const stats = summary.byDomain?.[domain] || { completed: 0, total: 0 };
                    return (
                      <ProgressBar
                        key={domain}
                        label={domain}
                        completed={stats.completed}
                        total={stats.total}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-[#0F172A]">By difficulty</h2>
                <p className="mt-0.5 text-sm text-[#64748B]">
                  Your completion across skill levels.
                </p>
                <div className="mt-5 space-y-5">
                  {DIFFICULTIES.map((difficulty) => {
                    const stats = summary.byDifficulty?.[difficulty] || {
                      completed: 0,
                      total: 0,
                    };
                    return (
                      <ProgressBar
                        key={difficulty}
                        label={difficulty}
                        completed={stats.completed}
                        total={stats.total}
                      />
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Recent completions
              </h2>
              <p className="mt-0.5 text-sm text-[#64748B]">
                Your last 5 completed resources.
              </p>

              {summary.recentlyCompleted.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] px-6 py-10 text-center">
                  <p className="text-sm font-medium text-[#0F172A]">
                    No resources completed yet
                  </p>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Mark a resource completed on the Resources page to see it here.
                  </p>
                  <Link
                    to="/resources"
                    className="mt-4 inline-flex items-center rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
                  >
                    Explore resources
                  </Link>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {summary.recentlyCompleted.map((item) => {
                    const safeUrl = isSafeHttpUrl(item.url);
                    return (
                      <li
                        key={item._id}
                        className="flex flex-col justify-between gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#10B981]"
                            aria-hidden="true"
                          >
                            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          </span>
                          <div>
                            {safeUrl ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-[#0F172A] hover:text-[#4F46E5] hover:underline"
                              >
                                {item.title}
                              </a>
                            ) : (
                              <p className="text-sm font-semibold text-[#0F172A]">
                                {item.title}
                              </p>
                            )}
                            <p className="mt-0.5 text-xs text-[#64748B]">
                              {item.domain} · {item.difficulty} · {item.resourceType}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-[#64748B]">
                          Completed {formatDate(item.completedAt)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
