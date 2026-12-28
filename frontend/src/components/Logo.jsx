export function Logo({ size = 'md' }) {
  const boxClass = size === 'lg' ? 'h-10 w-10 rounded-xl' : 'h-8 w-8 rounded-lg';
  const textClass = size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex ${boxClass} items-center justify-center bg-[#4F46E5] text-white shadow-sm`}
        aria-hidden="true"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l7 4v10l-7 4-7-4V7l7-4z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      </span>
      <span className={`${textClass} font-bold tracking-tight text-[#0F172A]`}>
        Path<span className="text-[#4F46E5]">Pilot</span>
      </span>
    </span>
  );
}
