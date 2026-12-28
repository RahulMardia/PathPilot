import {
  DOMAINS,
  DIFFICULTIES,
  RESOURCE_TYPES,
  LIMITS,
} from '../constants/index.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isSafeHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getUtf8ByteLength(value) {
  return new TextEncoder().encode(value).length;
}

export function validateRegisterForm({ name, email, password }) {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (trimmedName.length < LIMITS.NAME_MIN || trimmedName.length > LIMITS.NAME_MAX) {
    errors.name = `Name must be ${LIMITS.NAME_MIN}–${LIMITS.NAME_MAX} characters.`;
  }

  if (!trimmedEmail || trimmedEmail.length > LIMITS.EMAIL_MAX || !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (password.length < LIMITS.PASSWORD_MIN) {
    errors.password = `Password must be at least ${LIMITS.PASSWORD_MIN} characters.`;
  } else if (getUtf8ByteLength(password) > LIMITS.PASSWORD_MAX_BYTES) {
    errors.password = `Password must be at most ${LIMITS.PASSWORD_MAX_BYTES} bytes.`;
  }

  return errors;
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail || trimmedEmail.length > LIMITS.EMAIL_MAX || !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (getUtf8ByteLength(password) > LIMITS.PASSWORD_MAX_BYTES) {
    errors.password = `Password must be at most ${LIMITS.PASSWORD_MAX_BYTES} bytes.`;
  }

  return errors;
}

export function validateResourceForm(values) {
  const errors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const url = values.url.trim();

  if (title.length < LIMITS.TITLE_MIN || title.length > LIMITS.TITLE_MAX) {
    errors.title = `Title must be ${LIMITS.TITLE_MIN}–${LIMITS.TITLE_MAX} characters.`;
  }

  if (description.length < LIMITS.DESCRIPTION_MIN || description.length > LIMITS.DESCRIPTION_MAX) {
    errors.description = `Description must be ${LIMITS.DESCRIPTION_MIN}–${LIMITS.DESCRIPTION_MAX} characters.`;
  }

  if (!DOMAINS.includes(values.domain)) {
    errors.domain = 'Please select a valid domain.';
  }

  if (!DIFFICULTIES.includes(values.difficulty)) {
    errors.difficulty = 'Please select a valid difficulty.';
  }

  if (!RESOURCE_TYPES.includes(values.resourceType)) {
    errors.resourceType = 'Please select a valid resource type.';
  }

  if (!url) {
    errors.url = 'URL is required.';
  } else if (url.length > LIMITS.URL_MAX) {
    errors.url = `URL must be at most ${LIMITS.URL_MAX} characters.`;
  } else if (!isSafeHttpUrl(url)) {
    errors.url = 'URL must start with http:// or https://.';
  }

  return errors;
}

export function mapApiFieldErrors(apiError) {
  const fieldErrors = {};
  if (!apiError?.details || !Array.isArray(apiError.details)) {
    return fieldErrors;
  }

  for (const item of apiError.details) {
    if (item.field && item.message && !fieldErrors[item.field]) {
      fieldErrors[item.field] = item.message;
    }
  }

  return fieldErrors;
}
