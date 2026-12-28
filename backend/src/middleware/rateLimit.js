import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export function createRateLimiter({
  windowMs = FIFTEEN_MINUTES_MS,
  limit,
  message,
  skipInTest = true,
}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => skipInTest && env.NODE_ENV === 'test',
    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message,
          details: [],
        },
      });
    },
  });
}

// Baseline limit for all /api endpoints.
export const apiLimiter = createRateLimiter({
  limit: 120,
  message: 'Too many requests. Please slow down and try again shortly.',
});

// Stricter limits on authentication endpoints to slow brute-force attempts.
export const registerLimiter = createRateLimiter({
  limit: 10,
  message: 'Too many registration attempts. Please try again in 15 minutes.',
});

export const loginLimiter = createRateLimiter({
  limit: 10,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});

// Stricter limit on creating shared learning resources.
export const createResourceLimiter = createRateLimiter({
  limit: 20,
  message: 'Too many resources created recently. Please try again in 15 minutes.',
});
