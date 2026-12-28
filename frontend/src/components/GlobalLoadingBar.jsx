import { useSyncExternalStore } from 'react';
import {
  getActiveRequestCount,
  subscribeToLoading,
} from '../api/client.js';

export function GlobalLoadingBar() {
  const pendingCount = useSyncExternalStore(
    subscribeToLoading,
    getActiveRequestCount,
    () => 0
  );

  if (pendingCount === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/15 backdrop-blur-[1px]"
    >
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-[#FFFFFF] px-7 py-5 shadow-lg">
        <span
          className="h-9 w-9 animate-spin rounded-full border-3 border-indigo-100 border-t-[#4F46E5]"
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-[#0F172A]">Loading...</span>
      </div>
    </div>
  );
}
