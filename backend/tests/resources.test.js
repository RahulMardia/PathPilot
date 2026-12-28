import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { startTestDB, clearTestDB, stopTestDB } from './testDb.js';

const app = createApp();
const ORIGIN = env.CLIENT_ORIGIN;

async function registerStudent(name, email) {
  const res = await request(app)
    .post('/api/auth/register')
    .set('Origin', ORIGIN)
    .send({ name, email, password: 'StrongPassword123' });

  const tokenCookie = (res.headers['set-cookie'] || [])
    .find((cookie) => cookie.startsWith('token='))
    .split(';')[0];

  return { user: res.body.data, cookie: tokenCookie };
}

async function createResource(cookie, overrides = {}) {
  return request(app)
    .post('/api/resources')
    .set('Origin', ORIGIN)
    .set('Cookie', cookie)
    .send({
      title: 'React Official Guide',
      description: 'Official documentation covering components, state, hooks, and rendering.',
      domain: 'Web Development',
      difficulty: 'Beginner',
      resourceType: 'Documentation',
      url: 'https://react.dev/learn',
      ...overrides,
    });
}

describe('Resources and Progress API', () => {
  beforeAll(startTestDB);
  beforeEach(clearTestDB);
  afterAll(stopTestDB);

  it('creates a resource and assigns createdBy from the authenticated user', async () => {
    const student = await registerStudent('Alice', 'alice@example.com');
    const res = await createResource(student.cookie);

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('React Official Guide');
    expect(res.body.data.createdBy).toBe(student.user._id);
    expect(res.body.data.status).toBe('pending');
    expect(res.body.data.completedAt).toBeNull();
  });

  it('rejects validation failures, javascript:/data: URLs, unknown fields, and duplicate URLs', async () => {
    const student = await registerStudent('Alice', 'alice@example.com');

    const invalidFields = await createResource(student.cookie, {
      title: 'Hi',
      description: 'Short',
      domain: 'History',
    });
    expect(invalidFields.status).toBe(400);
    expect(invalidFields.body.error.code).toBe('VALIDATION_ERROR');

    const jsUrl = await createResource(student.cookie, {
      url: 'javascript:alert(1)',
    });
    expect(jsUrl.status).toBe(400);
    expect(jsUrl.body.error.details[0].field).toBe('url');

    const dataUrl = await createResource(student.cookie, {
      url: 'data:text/html,<script>alert(1)</script>',
    });
    expect(dataUrl.status).toBe(400);
    expect(dataUrl.body.error.details[0].field).toBe('url');

    const unknownField = await createResource(student.cookie, {
      url: 'https://example.com/unknown-field-test',
      createdBy: '507f1f77bcf86cd799439011',
    });
    expect(unknownField.status).toBe(400);
    expect(unknownField.body.error.details[0].field).toBe('createdBy');

    const first = await createResource(student.cookie, {
      url: 'https://example.com/duplicate-url',
    });
    expect(first.status).toBe(201);

    const dup = await createResource(student.cookie, {
      title: 'Another Title',
      url: 'https://example.com/duplicate-url',
    });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('DUPLICATE_URL');
    expect(dup.body.error.details[0].field).toBe('url');
  });

  it('combines search, domain, and difficulty filters with AND and escapes regex characters', async () => {
    const student = await registerStudent('Alice', 'alice@example.com');

    await createResource(student.cookie, {
      title: 'React Basics',
      domain: 'Web Development',
      difficulty: 'Beginner',
      url: 'https://example.com/react-basics',
    });
    await createResource(student.cookie, {
      title: 'React Performance',
      domain: 'Web Development',
      difficulty: 'Advanced',
      url: 'https://example.com/react-perf',
    });
    await createResource(student.cookie, {
      title: 'C++ Trees (Advanced)',
      domain: 'DSA',
      difficulty: 'Advanced',
      url: 'https://example.com/cpp-trees',
    });

    const combined = await request(app)
      .get('/api/resources?search=react&domain=Web%20Development&difficulty=Beginner')
      .set('Cookie', student.cookie);
    expect(combined.status).toBe(200);
    expect(combined.body.data).toHaveLength(1);
    expect(combined.body.data[0].title).toBe('React Basics');

    const regexSpecial = await request(app)
      .get(`/api/resources?search=${encodeURIComponent('.*(?')}`)
      .set('Cookie', student.cookie);
    expect(regexSpecial.status).toBe(200);
    expect(regexSpecial.body.data).toHaveLength(0);

    const literalParens = await request(app)
      .get(`/api/resources?search=${encodeURIComponent('C++ Trees (Advanced)')}`)
      .set('Cookie', student.cookie);
    expect(literalParens.status).toBe(200);
    expect(literalParens.body.data).toHaveLength(1);

    const noSqlInjection = await request(app)
      .get('/api/resources?domain[$ne]=DSA')
      .set('Cookie', student.cookie);
    expect(noSqlInjection.status).toBe(400);
  });

  it('keeps progress idempotent, updates summary counts accurately, and isolates two students', async () => {
    const alice = await registerStudent('Alice', 'alice@example.com');
    const bob = await registerStudent('Bob', 'bob@example.com');

    const createdIds = [];
    for (let i = 1; i <= 6; i += 1) {
      const domain = i <= 2 ? 'DSA' : i <= 4 ? 'Web Development' : 'AI/ML';
      const difficulty = i % 3 === 1 ? 'Beginner' : i % 3 === 2 ? 'Intermediate' : 'Advanced';
      const res = await createResource(alice.cookie, {
        title: `Resource ${i}`,
        domain,
        difficulty,
        url: `https://example.com/resource-${i}`,
      });
      createdIds.push(res.body.data._id);
    }

    // Mark first resource completed twice — completedAt must stay identical.
    const firstComplete = await request(app)
      .put(`/api/resources/${createdIds[0]}/progress`)
      .set('Origin', ORIGIN)
      .set('Cookie', alice.cookie)
      .send({ status: 'completed' });
    expect(firstComplete.status).toBe(200);
    expect(firstComplete.body.data.status).toBe('completed');
    expect(firstComplete.body.data.completedAt).toBeTruthy();

    await new Promise((resolve) => setTimeout(resolve, 20));

    const secondComplete = await request(app)
      .put(`/api/resources/${createdIds[0]}/progress`)
      .set('Origin', ORIGIN)
      .set('Cookie', alice.cookie)
      .send({ status: 'completed' });
    expect(secondComplete.status).toBe(200);
    expect(secondComplete.body.data.completedAt).toBe(firstComplete.body.data.completedAt);

    // Mark all 6 completed for Alice so recentlyCompleted cap (5) is verified.
    for (let i = 1; i < createdIds.length; i += 1) {
      const res = await request(app)
        .put(`/api/resources/${createdIds[i]}/progress`)
        .set('Origin', ORIGIN)
        .set('Cookie', alice.cookie)
        .send({ status: 'completed' });
      expect(res.status).toBe(200);
    }

    const aliceSummary = await request(app)
      .get('/api/progress/summary')
      .set('Cookie', alice.cookie);
    expect(aliceSummary.status).toBe(200);
    expect(aliceSummary.body.data.total).toBe(6);
    expect(aliceSummary.body.data.completed).toBe(6);
    expect(aliceSummary.body.data.pending).toBe(0);
    expect(aliceSummary.body.data.byDomain.DSA).toEqual({ completed: 2, total: 2 });
    expect(aliceSummary.body.data.byDifficulty.Beginner).toEqual({ completed: 2, total: 2 });
    expect(aliceSummary.body.data.recentlyCompleted).toHaveLength(5);

    // Bob sees every resource as pending and 0 completed in summary.
    const bobResource = await request(app)
      .get(`/api/resources/${createdIds[0]}`)
      .set('Cookie', bob.cookie);
    expect(bobResource.status).toBe(200);
    expect(bobResource.body.data.status).toBe('pending');
    expect(bobResource.body.data.completedAt).toBeNull();

    const bobSummary = await request(app)
      .get('/api/progress/summary')
      .set('Cookie', bob.cookie);
    expect(bobSummary.status).toBe(200);
    expect(bobSummary.body.data.total).toBe(6);
    expect(bobSummary.body.data.completed).toBe(0);
    expect(bobSummary.body.data.pending).toBe(6);
    expect(bobSummary.body.data.recentlyCompleted).toHaveLength(0);

    // Alice reverts one resource back to pending.
    const undo = await request(app)
      .put(`/api/resources/${createdIds[0]}/progress`)
      .set('Origin', ORIGIN)
      .set('Cookie', alice.cookie)
      .send({ status: 'pending' });
    expect(undo.status).toBe(200);
    expect(undo.body.data.status).toBe('pending');
    expect(undo.body.data.completedAt).toBeNull();
  });

  it('rejects bad ObjectIds with 400 and nonexistent valid IDs with 404', async () => {
    const alice = await registerStudent('Alice', 'alice@example.com');

    const badGet = await request(app)
      .get('/api/resources/not-a-valid-id')
      .set('Cookie', alice.cookie);
    expect(badGet.status).toBe(400);

    const badPut = await request(app)
      .put('/api/resources/not-a-valid-id/progress')
      .set('Origin', ORIGIN)
      .set('Cookie', alice.cookie)
      .send({ status: 'completed' });
    expect(badPut.status).toBe(400);

    const missingGet = await request(app)
      .get('/api/resources/507f1f77bcf86cd799439011')
      .set('Cookie', alice.cookie);
    expect(missingGet.status).toBe(404);

    const missingPut = await request(app)
      .put('/api/resources/507f1f77bcf86cd799439011/progress')
      .set('Origin', ORIGIN)
      .set('Cookie', alice.cookie)
      .send({ status: 'completed' });
    expect(missingPut.status).toBe(404);
  });
});
