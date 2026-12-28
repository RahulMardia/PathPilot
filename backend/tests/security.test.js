import express from 'express';
import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createRateLimiter } from '../src/middleware/rateLimit.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

const app = createApp();

describe('Security and error handling', () => {
  it('returns 200 ok from /api/health with Cache-Control: no-store', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('rejects state-changing requests from an untrusted Origin (CSRF protection)', async () => {
    const postRes = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://attacker.example')
      .send({ email: 'a@example.com', password: 'StrongPassword123' });

    expect(postRes.status).toBe(403);
    expect(postRes.body.error.code).toBe('INVALID_ORIGIN');

    const putRes = await request(app)
      .put('/api/resources/507f1f77bcf86cd799439011/progress')
      .set('Origin', 'https://attacker.example')
      .send({ status: 'completed' });

    expect(putRes.status).toBe(403);
    expect(putRes.body.error.code).toBe('INVALID_ORIGIN');
  });

  it('rejects non-JSON request bodies with 415', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .send('email=a@example.com&password=StrongPassword123');

    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  it('returns 400 on malformed JSON and 404 on unknown routes', async () => {
    const badJson = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Content-Type', 'application/json')
      .send('{broken json');

    expect(badJson.status).toBe(400);
    expect(badJson.body.error.code).toBe('INVALID_JSON');

    const unknown = await request(app).get('/api/unknown-route');
    expect(unknown.status).toBe(404);
    expect(unknown.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 429 in the standard error shape when rate limit is exceeded', async () => {
    const miniApp = express();
    miniApp.use(
      '/test',
      createRateLimiter({
        windowMs: 60_000,
        limit: 2,
        message: 'Rate limit reached for test.',
        skipInTest: false,
      })
    );
    miniApp.get('/test', (_req, res) => res.json({ ok: true }));

    expect((await request(miniApp).get('/test')).status).toBe(200);
    expect((await request(miniApp).get('/test')).status).toBe(200);

    const blocked = await request(miniApp).get('/test');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      error: {
        code: 'RATE_LIMITED',
        message: 'Rate limit reached for test.',
        details: [],
      },
    });
  });

  it('never leaks stack traces in production mode', async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      const miniApp = express();
      miniApp.get('/boom', () => {
        throw new Error('Sensitive internal failure');
      });
      miniApp.use(errorHandler);

      const res = await request(miniApp).get('/boom');
      expect(res.status).toBe(500);
      expect(res.body).toEqual({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Something went wrong on the server',
          details: [],
        },
      });
      expect(JSON.stringify(res.body)).not.toContain('Sensitive internal failure');
      expect(JSON.stringify(res.body)).not.toContain('stack');
    } finally {
      consoleSpy.mockRestore();
      process.env.NODE_ENV = prevEnv;
    }
  });
});
