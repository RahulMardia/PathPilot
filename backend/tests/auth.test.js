import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { startTestDB, clearTestDB, stopTestDB } from './testDb.js';

const app = createApp();
const ORIGIN = env.CLIENT_ORIGIN;

function extractAuthCookie(response) {
  const cookies = response.headers['set-cookie'] || [];
  const tokenCookie = cookies.find((cookie) => cookie.startsWith('token='));
  return tokenCookie ? tokenCookie.split(';')[0] : '';
}

describe('Auth API', () => {
  beforeAll(startTestDB);
  beforeEach(clearTestDB);
  afterAll(stopTestDB);

  it('registers a new student, sets an HttpOnly cookie, and hides passwordHash', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Aarav Sharma',
        email: 'Aarav@Example.com',
        password: 'StrongPassword123',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Aarav Sharma');
    expect(res.body.data.email).toBe('aarav@example.com');
    expect(res.body.data.passwordHash).toBeUndefined();
    expect(res.body.data.password).toBeUndefined();

    const rawCookie = (res.headers['set-cookie'] || [])[0];
    expect(rawCookie).toContain('HttpOnly');
    expect(rawCookie).toContain('SameSite=Lax');
    expect(rawCookie).toContain('Path=/');
  });

  it('rejects duplicate email registration with 409', async () => {
    const payload = {
      name: 'First Student',
      email: 'dup@example.com',
      password: 'StrongPassword123',
    };

    const first = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send(payload);
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send(payload);

    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('EMAIL_IN_USE');
    expect(second.body.error.details[0].field).toBe('email');
  });

  it('rejects weak passwords and passwords over 72 bytes', async () => {
    const shortPw = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Weak Pw',
        email: 'weak@example.com',
        password: 'short',
      });
    expect(shortPw.status).toBe(400);
    expect(shortPw.body.error.details[0].field).toBe('password');

    const longPw = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Long Pw',
        email: 'long@example.com',
        password: 'a'.repeat(73),
      });
    expect(longPw.status).toBe(400);
    expect(longPw.body.error.details[0].field).toBe('password');
  });

  it('logs in successfully and returns the exact same error for wrong email and wrong password', async () => {
    await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Maya Patel',
        email: 'maya@example.com',
        password: 'StrongPassword123',
      });

    const okRes = await request(app)
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .send({
        email: 'maya@example.com',
        password: 'StrongPassword123',
      });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.email).toBe('maya@example.com');
    expect(okRes.body.data.passwordHash).toBeUndefined();
    expect(extractAuthCookie(okRes)).toMatch(/^token=/);

    const wrongEmail = await request(app)
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .send({
        email: 'missing@example.com',
        password: 'StrongPassword123',
      });

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .send({
        email: 'maya@example.com',
        password: 'WrongPassword123',
      });

    expect(wrongEmail.status).toBe(401);
    expect(wrongPassword.status).toBe(401);
    expect(wrongEmail.body).toEqual(wrongPassword.body);
  });

  it('logs out with 204 and clears the auth cookie', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Riya Verma',
        email: 'riya@example.com',
        password: 'StrongPassword123',
      });
    const cookie = extractAuthCookie(reg);

    const meBefore = await request(app).get('/api/auth/me').set('Cookie', cookie);
    expect(meBefore.status).toBe(200);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Origin', ORIGIN);
    expect(logoutRes.status).toBe(204);
    expect((logoutRes.headers['set-cookie'] || [])[0]).toContain('token=;');
  });

  it('blocks protected routes without a token, with a tampered token, and with an expired token', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);
    expect(noToken.body.error.code).toBe('UNAUTHORIZED');

    const tampered = await request(app)
      .get('/api/auth/me')
      .set('Cookie', 'token=not.a.valid.jwt');
    expect(tampered.status).toBe(401);
    expect(tampered.body.error.code).toBe('INVALID_TOKEN');

    const expiredToken = jwt.sign(
      { sub: '507f1f77bcf86cd799439011' },
      env.JWT_SECRET,
      { algorithm: 'HS256', expiresIn: -10 }
    );
    const expired = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `token=${expiredToken}`);
    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe('TOKEN_EXPIRED');
  });

  it('rejects unknown fields on register', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({
        name: 'Extra Field',
        email: 'extra@example.com',
        password: 'StrongPassword123',
        role: 'admin',
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details[0].field).toBe('role');
  });
});
