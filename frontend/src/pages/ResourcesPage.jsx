import { useCallback, useEffect, useState } from 'react';
import {
  LIMITS,
  PROGRESS_STATUSES,
  SEARCH_DEBOUNCE_MS,
} from '../constants/index.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useToast } from '../context/ToastContext.jsx';
import {
  fetchResources,
  updateResourceProgress,
} from '../api/resourceApi.js';
import { fetchProgressSummary } from '../api/progressApi.js';
import { formatPercent } from '../utils/format.js';
import { Navbar } from '../components/Navbar.jsx';
import { FilterBar } from '../components/FilterBar.jsx';
import { ResourceCard } from '../components/ResourceCard.jsx';
import { ResourceCardSkeleton } from '../components/ResourceCardSkeleton.jsx';
import { AddResourceDialog } from '../components/AddResourceDialog.jsx';
import { Pagination } from '../components/Pagination.jsx';

export function ResourcesPage() {
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [domain, setDomain] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [page, setPage] = useState(LIMITS.PAGE_DEFAULT);
  const [reloadTick, setReloadTick] = useState(0);

  const debouncedSearch = useDebounce(search.trim(), SEARCH_DEBOUNCE_MS);

  const [resources, setResources] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: LIMITS.LIMIT_DEFAULT,
    total: 0,
    totalPages: 0,
  });
  const [summary, setSummary] = useState({ total: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingIds, setUpdatingIds] = useState(() => new Set());
  const [isAddOpen, setIsAddOpen] = useState(false);

  const hasActiveFilters = Boolean(search.trim() || domain || difficulty);

  const loadSummary = useCallback(async (signal) => {
    try {
      const data = await fetchProgressSummary(signal);
      setSummary({ total: data.total, completed: data.completed });
    } catch (err) {
      if (err.name === 'AbortError') return;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadSummary(controller.signal);
    return () => controller.abort();
  }, [loadSummary, reloadTick]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadResources() {
      setLoading(true);
      setError('');
      try {
        const result = await fetchResources(
          {
            search: debouncedSearch,
            domain,
            difficulty,
            page,
            limit: LIMITS.LIMIT_DEFAULT,
          },
          controller.signal
        );
        setResources(result.data);
        setPagination(result.pagination);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load resources.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadResources();
    return () => controller.abort();
  }, [debouncedSearch, domain, difficulty, page, reloadTick]);

  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }

  function handleDomainChange(value) {
    setDomain(value);
    setPage(1);
  }

  function handleDifficultyChange(value) {
    setDifficulty(value);
    setPage(1);
  }

  function handleClearFilters() {
    setSearch('');
    setDomain('');
    setDifficulty('');
    setPage(1);
  }

  function handleRetry() {
    setReloadTick((tick) => tick + 1);
  }

  function handleResourceCreated() {
    setIsAddOpen(false);
    setPage(1);
    setReloadTick((tick) => tick + 1);
    showToast('Resource added successfully.');
  }

  async function handleToggleStatus(resource) {
    const resourceId = resource._id;
    if (updatingIds.has(resourceId)) return;

    const previousStatus = resource.status;
    const previousCompletedAt = resource.completedAt;
    const nextStatus =
      previousStatus === PROGRESS_STATUSES.COMPLETED
        ? PROGRESS_STATUSES.PENDING
        : PROGRESS_STATUSES.COMPLETED;
    const delta = nextStatus === PROGRESS_STATUSES.COMPLETED ? 1 : -1;

    setUpdatingIds((prev) => new Set(prev).add(resourceId));

    // Optimistic UI update for both card and completed counter.
    setResources((prev) =>
      prev.map((item) =>
        item._id === resourceId
          ? {
              ...item,
              status: nextStatus,
              completedAt:
                nextStatus === PROGRESS_STATUSES.COMPLETED
                  ? item.completedAt || new Date().toISOString()
                  : null,
            }
          : item
      )
    );
    setSummary((prev) => ({
      ...prev,
      completed: Math.max(0, prev.completed + delta),
    }));

    try {
      const updated = await updateResourceProgress(resourceId, nextStatus);
      setResources((prev) =>
        prev.map((item) =>
          item._id === resourceId
            ? {
                ...item,
                status: updated.status,
                completedAt: updated.completedAt,
              }
            : item
        )
      );
      loadSummary();
    } catch (err) {
      // Roll back card status and completed counter if the request fails.
      setResources((prev) =>
        prev.map((item) =>
          item._id === resourceId
            ? {
                ...item,
                status: previousStatus,
                completedAt: previousCompletedAt,
              }
            : item
        )
      );
      setSummary((prev) => ({
        ...prev,
        completed: Math.max(0, prev.completed - delta),
      }));
      showToast(err.message || 'Could not update progress. Changes reverted.', 'error');
    } finally {
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(resourceId);
        return next;
      });
    }
  }

  const completionPercent = formatPercent(summary.completed, summary.total);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Learning Resources
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Search, filter, and track your learning progress across domains.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-[#FFFFFF] px-4 py-2 shadow-sm">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-[#10B981]"
                aria-hidden="true"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Completed {summary.completed} of {summary.total}
                </p>
                <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4338CA]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add resource
            </button>
          </div>
        </div>

        <FilterBar
          search={search}
          domain={domain}
          difficulty={difficulty}
          onSearchChange={handleSearchChange}
          onDomainChange={handleDomainChange}
          onDifficultyChange={handleDifficultyChange}
          onClear={handleClearFilters}
          hasActiveFilters={hasActiveFilters}
        />

        {error && (
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <h2 className="text-sm font-semibold text-red-900">
                Could not load resources
              </h2>
              <p className="mt-0.5 text-sm text-red-800">{error}</p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="cursor-pointer rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div
            className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading resources"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <ResourceCardSkeleton key={index} />
            ))}
          </div>
        )}

        {!loading && !error && resources.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-[#FFFFFF] px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-[#4F46E5]">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">
              {hasActiveFilters ? 'No matching resources found' : 'No resources yet'}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#64748B]">
              {hasActiveFilters
                ? 'Nothing matched your current search or filter selection. Try adjusting or clearing your filters.'
                : 'Add the first learning resource to start building the shared library.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddOpen(true)}
                  className="cursor-pointer rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
                >
                  Add resource
                </button>
              )}
            </div>
          </div>
        )}

        {!loading && !error && resources.length > 0 && (
          <>
            <section
              aria-label="Resource list"
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {resources.map((resource) => (
                <ResourceCard
                  key={resource._id}
                  resource={resource}
                  onToggleStatus={handleToggleStatus}
                  isUpdating={updatingIds.has(resource._id)}
                />
              ))}
            </section>

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={setPage}
            />
          </>
        )}
      </main>

      <AddResourceDialog
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={handleResourceCreated}
      />
    </div>
  );
}
