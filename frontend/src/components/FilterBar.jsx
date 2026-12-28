import { DOMAINS, DIFFICULTIES, LIMITS } from '../constants/index.js';

export function FilterBar({
  search,
  domain,
  difficulty,
  onSearchChange,
  onDomainChange,
  onDifficultyChange,
  onClear,
  hasActiveFilters,
}) {
  return (
    <section
      aria-label="Search and filter resources"
      className="rounded-xl border border-slate-200 bg-[#FFFFFF] p-4 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="resource-search"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[#64748B] uppercase"
          >
            Search by title
          </label>
          <div className="relative">
            <svg
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              id="resource-search"
              type="search"
              value={search}
              maxLength={LIMITS.SEARCH_MAX}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="e.g. React, Algorithms, Neural Networks..."
              className="w-full rounded-lg border border-slate-300 bg-[#FFFFFF] py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-[#64748B]/70 focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20 focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="filter-domain"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[#64748B] uppercase"
          >
            Domain
          </label>
          <select
            id="filter-domain"
            value={domain}
            onChange={(e) => onDomainChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20 focus:outline-none"
          >
            <option value="">All domains</option>
            {DOMAINS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="filter-difficulty"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-[#64748B] uppercase"
          >
            Difficulty
          </label>
          <select
            id="filter-difficulty"
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20 focus:outline-none"
          >
            <option value="">All levels</option>
            {DIFFICULTIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasActiveFilters}
            className="w-full cursor-pointer rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear filters
          </button>
        </div>
      </div>
    </section>
  );
}
