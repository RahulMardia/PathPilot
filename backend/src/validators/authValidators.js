import { z } from 'zod';
import { LIMITS } from '../constants/index.js';

const emailSchema = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .max(LIMITS.EMAIL_MAX, { error: `Email must be at most ${LIMITS.EMAIL_MAX} characters` })
  .pipe(z.email({ error: 'Please provide a valid email address' }));

const passwordSchema = z
  .string({ error: 'Password is required' })
  .min(LIMITS.PASSWORD_MIN, {
    error: `Password must be at least ${LIMITS.PASSWORD_MIN} characters`,
  })
  .refine((value) => Buffer.byteLength(value, 'utf8') <= LIMITS.PASSWORD_MAX_BYTES, {
    error: `Password must be at most ${LIMITS.PASSWORD_MAX_BYTES} bytes`,
  });

export const registerSchema = z.strictObject({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(LIMITS.NAME_MIN, { error: `Name must be at least ${LIMITS.NAME_MIN} characters` })
    .max(LIMITS.NAME_MAX, { error: `Name must be at most ${LIMITS.NAME_MAX} characters` }),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.strictObject({
  email: emailSchema,
  password: z
    .string({ error: 'Password is required' })
    .min(1, { error: 'Password is required' })
    .refine((value) => Buffer.byteLength(value, 'utf8') <= LIMITS.PASSWORD_MAX_BYTES, {
      error: `Password must be at most ${LIMITS.PASSWORD_MAX_BYTES} bytes`,
    }),
});
