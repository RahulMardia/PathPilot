import { Component } from 'react';
import { Logo } from './Logo.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error('Uncaught UI error:', error);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  handleReload = () => {
    window.location.href = '/';
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-[#FFFFFF] p-8 text-center shadow-sm"
        >
          <div className="flex justify-center">
            <Logo size="lg" />
          </div>

          <div
            className="mx-auto mt-7 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600"
            aria-hidden="true"
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4m0 4h.01" />
            </svg>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A]">
            Something went wrong
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            An unexpected error interrupted this page. Try again or reload to return to PathPilot.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={this.handleReset}
              className="cursor-pointer rounded-lg border border-slate-200 bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="cursor-pointer rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4338CA]"
            >
              Reload page
            </button>
          </div>
        </div>
      </main>
    );
  }
}
