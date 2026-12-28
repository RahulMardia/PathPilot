import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Logo } from '../components/Logo.jsx';

export function NotFoundPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const homePath = user ? '/resources' : '/login';
  const homeLabel = user ? 'Back to Resources' : 'Go to Log in';

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-[#FFFFFF] p-8 text-center shadow-sm">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>

        <p className="mt-8 text-6xl font-extrabold tracking-tight text-[#4F46E5]">
          404
        </p>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A]">
          Page not found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="cursor-pointer rounded-lg border border-slate-200 bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
          >
            Go back
          </button>
          <Link
            to={homePath}
            className="inline-flex items-center justify-center rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4338CA]"
          >
            {homeLabel}
          </Link>
        </div>
      </div>
    </main>
  );
}
