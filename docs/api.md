# REST API Reference — PathPilot

Base URL: `/api` (JSON only)

An importable Postman collection covering all endpoints and negative security checks is available at [docs/PathPilot.postman_collection.json](./PathPilot.postman_collection.json).

---

## Common Conventions

### Authentication
- Register and login issue a JWT (`HS256`, `sub: userId`, `1d` expiry) stored in an **`HttpOnly`, `SameSite=Lax`, `Path=/`** cookie named `token` (`Secure` in production).
- Protected routes require a valid `token` cookie and return `401` otherwise.
- User identity is always taken from the verified token — never from body, query, or custom headers.

### CSRF Protection
On `POST` and `PUT` requests under `/api`:
- If an `Origin` header is present and does not match `CLIENT_ORIGIN`, the server rejects the request with `403 INVALID_ORIGIN`.
- Requests that carry a body must use `Content-Type: application/json` (`415 UNSUPPORTED_MEDIA_TYPE` otherwise).

### Standard Error Shape
All error responses follow one format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "url", "message": "URL must start with http:// or https://" }
    ]
  }
}
```

### Rate Limits
| Scope | Limit |
| --- | --- |
| All `/api` routes | 120 requests / 15 min per IP |
| `POST /api/auth/register` | 10 requests / 15 min per IP |
| `POST /api/auth/login` | 10 requests / 15 min per IP |
| `POST /api/resources` | 20 requests / 15 min per IP |

Exceeding a limit returns `429` with `code: "RATE_LIMITED"`.

---

## 1. Health

### `GET /api/health`
Public health check.

**Response `200 OK`:**
```json
{ "status": "ok" }
```

---

## 2. Auth

### `POST /api/auth/register`
Public. Creates a new student account and sets the `token` cookie. Rejects unknown body fields.

**Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "StrongPassword123"
}
```

**Response `201 Created`:**
```json
{
  "data": {
    "_id": "67c1f2a3e4b0c9d123456789",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "createdAt": "2026-12-28T09:23:00.000Z",
    "updatedAt": "2026-12-28T09:23:00.000Z"
  }
}
```

**Errors:** `400 VALIDATION_ERROR` (weak password, >72 bytes, invalid email, unknown field), `403 INVALID_ORIGIN`, `409 EMAIL_IN_USE`, `415 UNSUPPORTED_MEDIA_TYPE`, `429 RATE_LIMITED`.

---

### `POST /api/auth/login`
Public. Authenticates a student and sets the `token` cookie. Wrong email and wrong password return the exact same error message.

**Request Body:**
```json
{
  "email": "aarav@example.com",
  "password": "StrongPassword123"
}
```

**Response `200 OK`:**
```json
{
  "data": {
    "_id": "67c1f2a3e4b0c9d123456789",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "createdAt": "2026-12-28T09:23:00.000Z",
    "updatedAt": "2026-12-28T09:23:00.000Z"
  }
}
```

**Errors:** `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`, `403 INVALID_ORIGIN`, `415 UNSUPPORTED_MEDIA_TYPE`, `429 RATE_LIMITED`.

---

### `POST /api/auth/logout`
Public. Clears the `token` cookie.

**Response:** `204 No Content` (empty body)

**Errors:** `403 INVALID_ORIGIN`.

---

### `GET /api/auth/me`
Protected. Returns the currently logged-in student.

**Response `200 OK`:**
```json
{
  "data": {
    "_id": "67c1f2a3e4b0c9d123456789",
    "name": "Aarav Sharma",
    "email": "aarav@example.com",
    "createdAt": "2026-12-28T09:23:00.000Z",
    "updatedAt": "2026-12-28T09:23:00.000Z"
  }
}
```

**Errors:** `401 UNAUTHORIZED`, `401 INVALID_TOKEN`, `401 TOKEN_EXPIRED`.

---

## 3. Resources

### `GET /api/resources`
Protected. Lists resources newest first with the logged-in student's progress status.

**Query Parameters (all optional, strings only; filters combine with AND):**
- `search` — case-insensitive title match (regex-escaped, max 100 chars)
- `domain` — `"DSA"` \| `"Web Development"` \| `"AI/ML"`
- `difficulty` — `"Beginner"` \| `"Intermediate"` \| `"Advanced"`
- `page` — positive integer (default `1`)
- `limit` — positive integer `1–50` (default `12`)

Unknown or non-string query keys (e.g. `?domain[$ne]=DSA`) return `400 VALIDATION_ERROR`.

**Response `200 OK`:**
```json
{
  "data": [
    {
      "_id": "67c1f2a3e4b0c9d123456790",
      "title": "React Official Quick Start",
      "description": "Hands-on official documentation teaching components, props, state, hooks, and thinking in React.",
      "domain": "Web Development",
      "difficulty": "Beginner",
      "resourceType": "Documentation",
      "url": "https://react.dev/learn",
      "createdBy": null,
      "createdAt": "2026-12-28T09:23:00.120Z",
      "updatedAt": "2026-12-28T09:23:00.120Z",
      "status": "pending",
      "completedAt": null
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 15,
    "totalPages": 2
  }
}
```

---

### `GET /api/resources/:id`
Protected. Fetches a single resource with the logged-in student's status.

**Response `200 OK`:**
```json
{
  "data": {
    "_id": "67c1f2a3e4b0c9d123456790",
    "title": "React Official Quick Start",
    "description": "Hands-on official documentation teaching components, props, state, hooks, and thinking in React.",
    "domain": "Web Development",
    "difficulty": "Beginner",
    "resourceType": "Documentation",
    "url": "https://react.dev/learn",
    "createdBy": null,
    "createdAt": "2026-12-28T09:23:00.120Z",
    "updatedAt": "2026-12-28T09:23:00.120Z",
    "status": "pending",
    "completedAt": null
  }
}
```

**Errors:** `400 VALIDATION_ERROR` (invalid ObjectId), `401`, `404 RESOURCE_NOT_FOUND`.

---

### `POST /api/resources`
Protected. Adds a new shared resource. `createdBy` is set by the server from `req.userId`. Unknown fields are rejected.

**Request Body:**
```json
{
  "title": "MDN JavaScript Guide",
  "description": "Official Mozilla guide covering JavaScript fundamentals, promises, async/await, and modules.",
  "domain": "Web Development",
  "difficulty": "Beginner",
  "resourceType": "Documentation",
  "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"
}
```

**Response `201 Created`:**
```json
{
  "data": {
    "_id": "67c1f310e4b0c9d123456799",
    "title": "MDN JavaScript Guide",
    "description": "Official Mozilla guide covering JavaScript fundamentals, promises, async/await, and modules.",
    "domain": "Web Development",
    "difficulty": "Beginner",
    "resourceType": "Documentation",
    "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    "createdBy": "67c1f2a3e4b0c9d123456789",
    "createdAt": "2026-12-28T10:00:00.000Z",
    "updatedAt": "2026-12-28T10:00:00.000Z",
    "status": "pending",
    "completedAt": null
  }
}
```

**Errors:** `400 VALIDATION_ERROR` (including non-http/https URLs like `javascript:` or `data:`), `401`, `403 INVALID_ORIGIN`, `409 DUPLICATE_URL`, `415`, `429 RATE_LIMITED`.

---

## 4. Progress

### `PUT /api/resources/:id/progress`
Protected. Idempotently upserts the logged-in student's progress for a resource. Repeating `"completed"` preserves the original `completedAt` timestamp.

**Request Body:**
```json
{
  "status": "completed"
}
```

**Response `200 OK`:**
```json
{
  "data": {
    "_id": "67c1f2b8e4b0c9d123456801",
    "userId": "67c1f2a3e4b0c9d123456789",
    "resourceId": "67c1f2a3e4b0c9d123456790",
    "status": "completed",
    "completedAt": "2026-12-28T10:15:42.510Z",
    "createdAt": "2026-12-28T10:15:42.510Z",
    "updatedAt": "2026-12-28T10:15:42.510Z"
  }
}
```

**Errors:** `400 VALIDATION_ERROR`, `401`, `403 INVALID_ORIGIN`, `404 RESOURCE_NOT_FOUND`, `415`.

---

### `GET /api/progress/summary`
Protected. Returns overall progress totals, domain/difficulty breakdowns, and the 5 most recently completed resources for the logged-in student. Counts always cover **all** resources in the database, not filtered subsets.

**Response `200 OK`:**
```json
{
  "data": {
    "total": 15,
    "completed": 2,
    "pending": 13,
    "byDomain": {
      "DSA": { "completed": 1, "total": 5 },
      "Web Development": { "completed": 1, "total": 5 },
      "AI/ML": { "completed": 0, "total": 5 }
    },
    "byDifficulty": {
      "Beginner": { "completed": 2, "total": 6 },
      "Intermediate": { "completed": 0, "total": 6 },
      "Advanced": { "completed": 0, "total": 3 }
    },
    "recentlyCompleted": [
      {
        "_id": "67c1f2a3e4b0c9d123456790",
        "title": "React Official Quick Start",
        "domain": "Web Development",
        "difficulty": "Beginner",
        "resourceType": "Documentation",
        "url": "https://react.dev/learn",
        "completedAt": "2026-12-28T10:15:42.510Z"
      }
    ]
  }
}
```

**Errors:** `401`.
