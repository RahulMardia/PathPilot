export function Pagination({ page, totalPages, total, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row"
    >
      <p className="text-sm text-[#64748B]">
        Page <span className="font-semibold text-[#0F172A]">{page}</span> of{' '}
        <span className="font-semibold text-[#0F172A]">{totalPages}</span> ({total} resources)
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="cursor-pointer rounded-lg border border-slate-200 bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        {pages.map((pageNum) => {
          const isCurrent = pageNum === page;
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 text-sm font-medium transition-colors ${
                isCurrent
                  ? 'bg-[#4F46E5] text-white'
                  : 'border border-slate-200 bg-[#FFFFFF] text-[#0F172A] hover:bg-slate-50'
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="cursor-pointer rounded-lg border border-slate-200 bg-[#FFFFFF] px-3 py-1.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </nav>
  );
}
