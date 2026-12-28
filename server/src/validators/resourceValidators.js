import { z } from 'zod';
import {
  DOMAINS,
  DIFFICULTIES,
  RESOURCE_TYPES,
  PROGRESS_STATUSES,
  LIMITS,
} from '../constants/index.js';

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

function isHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function optionalEnumQuery(allowedValues, label) {
  return z
    .string({ error: `${label} must be a string` })
    .trim()
    .optional()
    .transform((val) => (val === undefined || val === '' ? undefined : val))
    .refine((val) => val === undefined || allowedValues.includes(val), {
      error: `${label} must be one of: ${allowedValues.join(', ')}`,
    });
}

function optionalPositiveIntQuery({ defaultValue, maxValue, label }) {
  return z
    .string({ error: `${label} must be a string` })
    .trim()
    .optional()
    .transform((val) => (val === undefined || val === '' ? String(defaultValue) : val))
    .refine((val) => /^\d+$/.test(val), {
      error: `${label} must be a positive integer`,
    })
    .transform((val) => Number(val))
    .refine((num) => num >= 1, {
      error: `${label} must be at least 1`,
    })
    .refine((num) => (maxValue ? num <= maxValue : true), {
      error: `${label} must be at most ${maxValue}`,
    });
}

export const resourceIdParamsSchema = z.strictObject({
  id: z
    .string({ error: 'Resource ID is required' })
    .regex(OBJECT_ID_PATTERN, { error: 'Invalid resource ID format' }),
});

export const listResourcesQuerySchema = z.strictObject({
  search: z
    .string({ error: 'Search must be a string' })
    .trim()
    .max(LIMITS.SEARCH_MAX, {
      error: `Search must be at most ${LIMITS.SEARCH_MAX} characters`,
    })
    .optional()
    .transform((val) => (val === '' ? undefined : val)),
  domain: optionalEnumQuery(DOMAINS, 'Domain'),
  difficulty: optionalEnumQuery(DIFFICULTIES, 'Difficulty'),
  page: optionalPositiveIntQuery({ defaultValue: LIMITS.PAGE_DEFAULT, label: 'Page' }),
  limit: optionalPositiveIntQuery({
    defaultValue: LIMITS.LIMIT_DEFAULT,
    maxValue: LIMITS.LIMIT_MAX,
    label: 'Limit',
  }),
});

export const createResourceSchema = z.strictObject({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(LIMITS.TITLE_MIN, { error: `Title must be at least ${LIMITS.TITLE_MIN} characters` })
    .max(LIMITS.TITLE_MAX, { error: `Title must be at most ${LIMITS.TITLE_MAX} characters` }),
  description: z
    .string({ error: 'Description is required' })
    .trim()
    .min(LIMITS.DESCRIPTION_MIN, {
      error: `Description must be at least ${LIMITS.DESCRIPTION_MIN} characters`,
    })
    .max(LIMITS.DESCRIPTION_MAX, {
      error: `Description must be at most ${LIMITS.DESCRIPTION_MAX} characters`,
    }),
  domain: z.enum(DOMAINS, {
    error: `Domain must be one of: ${DOMAINS.join(', ')}`,
  }),
  difficulty: z.enum(DIFFICULTIES, {
    error: `Difficulty must be one of: ${DIFFICULTIES.join(', ')}`,
  }),
  resourceType: z.enum(RESOURCE_TYPES, {
    error: `Resource type must be one of: ${RESOURCE_TYPES.join(', ')}`,
  }),
  url: z
    .string({ error: 'URL is required' })
    .trim()
    .max(LIMITS.URL_MAX, { error: `URL must be at most ${LIMITS.URL_MAX} characters` })
    .refine(isHttpUrl, { error: 'URL must start with http:// or https://' }),
});

export const updateProgressSchema = z.strictObject({
  status: z.enum(PROGRESS_STATUSES, {
    error: `Status must be one of: ${PROGRESS_STATUSES.join(', ')}`,
  }),
});
