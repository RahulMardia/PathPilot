import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import {
  mapApiFieldErrors,
  validateRegisterForm,
} from '../utils/validation.js';
import { LIMITS } from '../constants/index.js';
import { Logo } from '../components/Logo.jsx';

export function RegisterPage() {
  const { user, loading, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/resources" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) setFormError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const errors = validateRegisterForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      showToast('Account created! Welcome to PathPilot.');
      navigate('/resources', { replace: true });
    } catch (err) {
      const serverFieldErrors = mapApiFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors(serverFieldErrors);
      }
      setFormError(err.message || 'Could not create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-[#FFFFFF] p-8 shadow-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#0F172A]">
            Create your student account
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Your learning progress is saved privately to your account.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="register-name" className="mb-1 block text-sm font-medium text-[#0F172A]">
              Full name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={LIMITS.NAME_MAX}
              value={values.name}
              onChange={handleChange}
              placeholder="Aarav Sharma"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
              className={`w-full rounded-lg border px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                fieldErrors.name
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            />
            {fieldErrors.name && (
              <p id="register-name-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="register-email" className="mb-1 block text-sm font-medium text-[#0F172A]">
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={LIMITS.EMAIL_MAX}
              value={values.email}
              onChange={handleChange}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              className={`w-full rounded-lg border px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            />
            {fieldErrors.email && (
              <p id="register-email-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="register-password" className="mb-1 block text-sm font-medium text-[#0F172A]">
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
              className={`w-full rounded-lg border px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                fieldErrors.password
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            />
            {fieldErrors.password && (
              <p id="register-password-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#4F46E5] hover:text-[#4338CA] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
