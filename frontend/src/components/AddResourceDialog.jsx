import { useEffect, useRef, useState } from 'react';
import {
  DOMAINS,
  DIFFICULTIES,
  RESOURCE_TYPES,
  LIMITS,
} from '../constants/index.js';
import {
  mapApiFieldErrors,
  validateResourceForm,
} from '../utils/validation.js';
import { createResourceRequest } from '../api/resourceApi.js';

const INITIAL_VALUES = {
  title: '',
  description: '',
  domain: DOMAINS[0],
  difficulty: DIFFICULTIES[0],
  resourceType: RESOURCE_TYPES[0],
  url: '',
};

export function AddResourceDialog({ isOpen, onClose, onCreated }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    titleInputRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, submitting]);

  if (!isOpen) return null;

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

    const clientErrors = validateResourceForm(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const created = await createResourceRequest({
        title: values.title.trim(),
        description: values.description.trim(),
        domain: values.domain,
        difficulty: values.difficulty,
        resourceType: values.resourceType,
        url: values.url.trim(),
      });
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      onCreated(created);
    } catch (err) {
      const serverFieldErrors = mapApiFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors(serverFieldErrors);
      }
      setFormError(err.message || 'Could not add resource. Please review the form.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !submitting) {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[1px]"
      onMouseDown={handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-resource-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-[#FFFFFF] p-6 shadow-xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="add-resource-title" className="text-xl font-bold text-[#0F172A]">
              Add learning resource
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Share a helpful article, video, course, doc, or practice set with all students.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="cursor-pointer rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#0F172A] disabled:opacity-50"
            aria-label="Close dialog"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="res-title" className="mb-1 block text-sm font-medium text-[#0F172A]">
              Title
            </label>
            <input
              ref={titleInputRef}
              id="res-title"
              name="title"
              type="text"
              value={values.title}
              onChange={handleChange}
              maxLength={LIMITS.TITLE_MAX}
              placeholder="e.g. React Official Documentation"
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? 'res-title-error' : undefined}
              className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                fieldErrors.title
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            />
            {fieldErrors.title && (
              <p id="res-title-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.title}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="res-description" className="mb-1 block text-sm font-medium text-[#0F172A]">
              Description
            </label>
            <textarea
              id="res-description"
              name="description"
              rows={3}
              value={values.description}
              onChange={handleChange}
              maxLength={LIMITS.DESCRIPTION_MAX}
              placeholder="Briefly describe what students will learn from this resource."
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={fieldErrors.description ? 'res-description-error' : undefined}
              className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                fieldErrors.description
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            />
            {fieldErrors.description && (
              <p id="res-description-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="res-domain" className="mb-1 block text-sm font-medium text-[#0F172A]">
                Domain
              </label>
              <select
                id="res-domain"
                name="domain"
                value={values.domain}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20 focus:outline-none"
              >
                {DOMAINS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {fieldErrors.domain && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.domain}</p>
              )}
            </div>

            <div>
              <label htmlFor="res-difficulty" className="mb-1 block text-sm font-medium text-[#0F172A]">
                Difficulty
              </label>
              <select
                id="res-difficulty"
                name="difficulty"
                value={values.difficulty}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20 focus:outline-none"
              >
                {DIFFICULTIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {fieldErrors.difficulty && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.difficulty}</p>
              )}
            </div>

            <div>
              <label htmlFor="res-type" className="mb-1 block text-sm font-medium text-[#0F172A]">
                Type
              </label>
              <select
                id="res-type"
                name="resourceType"
                value={values.resourceType}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/20 focus:outline-none"
              >
                {RESOURCE_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {fieldErrors.resourceType && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.resourceType}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="res-url" className="mb-1 block text-sm font-medium text-[#0F172A]">
              URL
            </label>
            <input
              id="res-url"
              name="url"
              type="url"
              value={values.url}
              onChange={handleChange}
              maxLength={LIMITS.URL_MAX}
              placeholder="https://example.com/resource"
              aria-invalid={Boolean(fieldErrors.url)}
              aria-describedby={fieldErrors.url ? 'res-url-error' : undefined}
              className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                fieldErrors.url
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            />
            {fieldErrors.url && (
              <p id="res-url-error" className="mt-1 text-xs font-medium text-red-600">
                {fieldErrors.url}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-lg border border-slate-200 bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Add resource'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
