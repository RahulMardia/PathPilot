# PathPilot — Mini Learning Resource Manager

A full-stack learning resource manager (SkillSynapse assignment) where students browse shared learning resources, search and filter by topic and difficulty, add new resources, and track their own learning progress per account.

---

## Features

- **Student Accounts & Auth:** Register, log in, log out, and stay signed in via `HttpOnly`, `SameSite=Lax` JWT cookies (`HS256`, 1-day expiry) — no `localStorage` tokens.
- **Shared Resource Library:** Browse responsive 1/2/3-column resource cards with domain, difficulty, resource type, completion state (text + icon, not color alone), and safe external links (`http`/`https` only, `rel="noopener noreferrer"`).
- **Search, Filter & Pagination:** 300 ms debounced title search (regex-escaped), combined AND filters for Domain (`DSA`, `Web Development`, `AI/ML`) and Difficulty (`Beginner`, `Intermediate`, `Advanced`), Clear filters, pagination, and `AbortController` to cancel stale requests.
- **Add Resource Dialog:** Accessible modal (`Escape` closes), client + server Zod validation, draft values preserved on errors, and field-level duplicate URL feedback.
- **Per-Account Progress Tracking:** Optimistic **Mark completed / Mark pending** toggle with automatic rollback on failure, global `"Completed X of Y"` counter, and a **My Progress** dashboard with domain/difficulty progress bars and the last 5 completed resources.
- **Security & Reliability:** `helmet`, `10kb` JSON body limit, CSRF `Origin` + JSON-only checks on `POST`/`PUT`, strict Zod v4 schemas rejecting unknown fields and non-string query operators, tiered rate limiting, centralized error mapping (no stack traces in production), and a dynamic centered loading spinner for all API calls.
- **Seed Data & Automated Tests:** Idempotent seed script (15 real-URL resources + demo account) and an 18-test Vitest + Supertest + `mongodb-memory-server` API suite.

---

## Tech Stack

- **Frontend (`frontend/`):** React, Vite, JavaScript, React Router, Tailwind CSS v4, native `fetch` API
- **Backend (`backend/`):** Node.js (LTS), Express 5, Mongoose 9, MongoDB Atlas, Zod 4, `bcrypt`, `jsonwebtoken`, `cookie-parser`, `helmet`, `express-rate-limit`, `dotenv`, `morgan`
- **Testing:** Vitest 5, Supertest, `mongodb-memory-server`

---

## Project Structure

```text
PathPilot/
├── backend/
│   ├── seed/
│   │   └── seed.js                # Idempotent seed script (15 resources + demo user)
│   ├── src/
│   │   ├── config/                # env.js (fail-fast loader), db.js
│   │   ├── constants/             # Single source of truth for enums & limits
│   │   ├── controllers/           # Thin HTTP request handlers
│   │   ├── middleware/            # auth, validate, originCheck, rateLimit, notFound, errorHandler
│   │   ├── models/                # User, Resource, Progress Mongoose schemas
│   │   ├── routes/                # health, auth, resources, progress routers
│   │   ├── services/              # Business logic and database queries
│   │   ├── utils/                 # AppError, jwt, regex escaping
│   │   ├── validators/            # Strict Zod v4 schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                     # auth, resources, security Vitest + Supertest suites
│   ├── .env.example
│   ├── package.json
│   └── vitest.config.js
├── frontend/
│   ├── src/
│   │   ├── api/                   # fetch wrapper (relative /api) + loading tracker
│   │   ├── components/            # Navbar, ResourceCard, AddResourceDialog, FilterBar, etc.
│   │   ├── constants/             # Mirrored enums & limits
│   │   ├── context/               # AuthContext, ToastContext
│   │   ├── hooks/                 # useDebounce
│   │   ├── pages/                 # LoginPage, RegisterPage, ResourcesPage, ProgressPage
│   │   ├── utils/                 # validation.js, format.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                # Production /api proxy rewrite + SPA fallback
│   └── vite.config.js             # Dev /api proxy to http://localhost:5000
├── docs/
│   ├── api.md                     # Endpoint-by-endpoint API reference
│   ├── schema.md                  # Collections, fields, indexes, ER diagram, samples
│   ├── PathPilot.postman_collection.json
│   ├── screenshots/               # App screenshots embedded below
│   └── videoDemo/                 # Demo recording MP4
├── .gitignore
└── README.md
```

---

## MongoDB Atlas Setup

1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database named **`PathPilot`** with initial collection **`users`** (Mongoose creates `resources` and `progresses` automatically).
3. Under **Security → Database Access**, create a database user with **Read and write to any database** (or `readWrite` on `PathPilot`).
4. Under **Security → Network Access**, allow your development IP (and later your Render server's outbound IP addresses, or `0.0.0.0/0` with a strong password).
5. Copy the connection string from **Connect → Drivers** and make sure it includes `/PathPilot` right before `?retryWrites=true&w=majority`.

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in your values (never commit `backend/.env`):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Port for the Express server |
| `NODE_ENV` | No | `development` | `development`, `production`, or `test` |
| `MONGODB_URI` | **Yes** | — | MongoDB Atlas connection string pointing to `/PathPilot` |
| `JWT_SECRET` | **Yes** | — | Long random string used to sign HS256 auth cookies |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Exact frontend origin allowed by CSRF `Origin` checks |
| `TRUST_PROXY` | No | `0` | Reverse proxy hops (`0` locally, `1` on Render) |
| `SEED_DEMO_PASSWORD` | Seed only | — | Password for `demo@pathpilot.dev` (8 chars min, 72 bytes max) |

Generate a strong `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

The frontend uses relative `/api` URLs and needs no secret environment variables. See `frontend/.env.example`.

---

## Install, Seed, Run & Test

*(On Windows PowerShell where `npm.ps1` may be restricted, replace `npm` with `npm.cmd`.)*

### 1. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Seed Sample Data (Idempotent)
Adds 15 curated learning resources across all domains and difficulties plus one demo student account (`demo@pathpilot.dev`). Safe to run multiple times without creating duplicates:
```bash
cd backend
npm run seed
```

### 3. Run in Development (Two Terminals)
Terminal 1 — Backend (`http://localhost:5000`):
```bash
cd backend
npm run dev
```

Terminal 2 — Frontend (`http://localhost:5173`, proxies `/api` to port `5000`):
```bash
cd frontend
npm run dev
```

### 4. Run Automated API Tests
Uses Vitest, Supertest, and `mongodb-memory-server` (no `.env` or live Atlas required; first run downloads and caches the MongoDB binary):
```bash
cd backend
npm test
```

### 5. Build Frontend for Production
```bash
cd frontend
npm run build
```

---

## Demo Login

After running `npm run seed`:
- **Email:** `demo@pathpilot.dev`
- **Password:** the value you set in `SEED_DEMO_PASSWORD` inside `backend/.env`

---

## Deployment (Render + Vercel)

Keeping `/api` proxied through Vercel makes the `HttpOnly` auth cookie first-party — no CORS configuration is required.

### Backend on Render
1. Create a new **Web Service** pointing to this repo with **Root Directory:** `backend`.
2. **Build Command:** `npm install`
3. **Start Command:** `npm start`
4. Set environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your Atlas URI>`
   - `JWT_SECRET=<your strong random secret>`
   - `CLIENT_ORIGIN=https://<your-vercel-domain>.vercel.app`
   - `TRUST_PROXY=1` (ensures rate limiting uses the real visitor IP from `req.ip`)
5. Add Render's outbound IP addresses to MongoDB Atlas **Network Access** (or `0.0.0.0/0` with a strong database password).
6. Note: Free Render services may spin down when idle, so the first request after inactivity can take several seconds.

### Frontend on Vercel
1. Edit [frontend/vercel.json](./frontend/vercel.json) and replace `YOUR-RENDER-BACKEND.onrender.com` with your live Render service hostname (keep the `/api/:path*` rewrite **before** the SPA fallback to `/index.html`).
2. Import this repo in Vercel with **Root Directory:** `frontend`.
3. **Build Command:** `npm run build` · **Output Directory:** `dist`
4. Deploy and test login, filters, adding a resource, progress tracking, and logout in a private/incognito window.

---

## Documentation

- [Database Schema](./docs/schema.md) — collections, fields, validation rules, indexes, ER diagram, and sample documents
- [REST API Reference](./docs/api.md) — all 10 endpoints with example requests, responses, error codes, and rate limits
- [Postman Collection](./docs/PathPilot.postman_collection.json) — importable v2.1 collection

---

## Assumptions

- The brief mentions students only, so there is no admin role; any logged-in student can add resources and all students view the shared catalog.
- Allowed resource types are standardized as `Article`, `Video`, `Course`, `Documentation`, and `Practice`.
- A resource with no document in `progresses` for a given user is treated as `pending`.
- Edit and delete operations for resources are intentionally out of scope.

## Known Limitations

- **No password reset or email verification** flows are implemented.
- **Stateless JWT expiry:** A copied/stolen token remains valid until its 1-day expiry (no server-side token revocation list).
- **Shared resource creation:** Any authenticated student can add new resources to the shared library.
- **No edit or delete** endpoints for existing resources.
- **Regex title search:** Works well for small/medium datasets; scaling would call for a MongoDB text/Atlas Search index, cursor pagination, and cached progress summaries.

---

## Screenshots & Demo Video

### Demo Video
- [Watch PathPilot Demo Recording (MP4, ~67 MB)](./docs/videoDemo/Screen%20Recording%202026-12-28%20204556.mp4)

### Login Page
![PathPilot Login Page](./docs/screenshots/Screenshot%202026-12-28%20203645.png)

### Register Page
![PathPilot Register Page](./docs/screenshots/Screenshot%202026-12-28%20203656.png)

### Learning Resources
![PathPilot Learning Resources Page](./docs/screenshots/Screenshot%202026-12-28%20203754.png)

### My Progress Dashboard
![PathPilot My Progress Dashboard](./docs/screenshots/Screenshot%202026-12-28%20203807.png)

### 404 Page Not Found
![PathPilot 404 Page Not Found](./docs/screenshots/Screenshot%202026-12-28%20204258.png)
