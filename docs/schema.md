# Database Schema — PathPilot

All collections use Mongoose `{ timestamps: true }`, which automatically manages `createdAt` and `updatedAt` dates.

Enum values and field limits are defined once in [backend/src/constants/index.js](../backend/src/constants/index.js) and mirrored in [frontend/src/constants/index.js](../frontend/src/constants/index.js).

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ RESOURCES : "creates (createdBy, nullable)"
    USERS ||--o{ PROGRESSES : "tracks (userId)"
    RESOURCES ||--o{ PROGRESSES : "has status in (resourceId)"

    USERS {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        date createdAt
        date updatedAt
    }

    RESOURCES {
        ObjectId _id PK
        string title
        string description
        string domain
        string difficulty
        string resourceType
        string url UK
        ObjectId createdBy FK
        date createdAt
        date updatedAt
    }

    PROGRESSES {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId resourceId FK
        string status
        date completedAt
        date createdAt
        date updatedAt
    }
```

---

## 1. Collection: `users` (Model: `User`)

Source: [backend/src/models/User.js](../backend/src/models/User.js)

| Field | Type | Rules |
| --- | --- | --- |
| `_id` | `ObjectId` | Auto-generated primary key |
| `name` | `String` | Required, trimmed, 2–60 characters |
| `email` | `String` | Required, trimmed, lowercase, max 254 characters, valid email regex, **unique** |
| `passwordHash` | `String` | Required, bcrypt hash (cost 12), `select: false`, stripped in `toJSON` (never returned to clients) |
| `createdAt` | `Date` | Auto-managed (`timestamps: true`) |
| `updatedAt` | `Date` | Auto-managed (`timestamps: true`) |

### Indexes
- `{ email: 1 }` — `unique: true`

### Validation Note
Plaintext passwords are validated before hashing in Zod (`8` characters minimum, `72` UTF-8 bytes maximum because bcrypt silently truncates longer inputs).

### Sample Document
```json
{
  "_id": "67c1f2a3e4b0c9d123456789",
  "name": "Demo Student",
  "email": "demo@pathpilot.dev",
  "passwordHash": "$2b$12$exampleHashStoredOnlyInMongoDB...",
  "createdAt": "2026-12-28T09:23:00.000Z",
  "updatedAt": "2026-12-28T09:23:00.000Z"
}
```

---

## 2. Collection: `resources` (Model: `Resource`)

Source: [backend/src/models/Resource.js](../backend/src/models/Resource.js)

| Field | Type | Rules |
| --- | --- | --- |
| `_id` | `ObjectId` | Auto-generated primary key |
| `title` | `String` | Required, trimmed, 3–120 characters |
| `description` | `String` | Required, trimmed, 10–1000 characters |
| `domain` | `String` | Required, enum: `"DSA"` \| `"Web Development"` \| `"AI/ML"` |
| `difficulty` | `String` | Required, enum: `"Beginner"` \| `"Intermediate"` \| `"Advanced"` |
| `resourceType` | `String` | Required, enum: `"Article"` \| `"Video"` \| `"Course"` \| `"Documentation"` \| `"Practice"` |
| `url` | `String` | Required, trimmed, max 2048 characters, `http://` or `https://` only, **unique** |
| `createdBy` | `ObjectId` \| `null` | Ref `"User"`. Set server-side from verified JWT (`req.userId`); `null` for seeded resources |
| `createdAt` | `Date` | Auto-managed (`timestamps: true`) |
| `updatedAt` | `Date` | Auto-managed (`timestamps: true`) |

### Indexes
- `{ url: 1 }` — `unique: true`
- `{ domain: 1, difficulty: 1 }` — speeds up combined domain/difficulty filtering
- `{ createdAt: -1 }` — speeds up newest-first resource listing

### Sample Document
```json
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
  "updatedAt": "2026-12-28T09:23:00.120Z"
}
```

---

## 3. Collection: `progresses` (Model: `Progress`)

Source: [backend/src/models/Progress.js](../backend/src/models/Progress.js)

| Field | Type | Rules |
| --- | --- | --- |
| `_id` | `ObjectId` | Auto-generated primary key |
| `userId` | `ObjectId` | Required, ref `"User"` (always sourced from verified JWT cookie) |
| `resourceId` | `ObjectId` | Required, ref `"Resource"` |
| `status` | `String` | Required, enum: `"pending"` \| `"completed"`, default `"pending"` |
| `completedAt` | `Date` \| `null` | Set when transitioning to `"completed"`, `null` when `"pending"` |
| `createdAt` | `Date` | Auto-managed (`timestamps: true`) |
| `updatedAt` | `Date` | Auto-managed (`timestamps: true`) |

### Indexes
- `{ userId: 1, resourceId: 1 }` — `unique: true` (prevents duplicate progress records for the same student and resource)
- `{ userId: 1, status: 1, completedAt: -1 }` — speeds up summary counts and last-5 recent completions

### Key Semantics
- **Missing document = `"pending"`:** Resources without a `Progress` document for the logged-in user are returned with `status: "pending"` and `completedAt: null`.
- **Idempotent completion:** Sending `"completed"` repeatedly preserves the **first** `completedAt` timestamp.
- **Per-user isolation:** Every query and write scopes strictly by `userId` from the verified JWT cookie so one student's progress never affects another's.

### Sample Document
```json
{
  "_id": "67c1f2b8e4b0c9d123456801",
  "userId": "67c1f2a3e4b0c9d123456789",
  "resourceId": "67c1f2a3e4b0c9d123456790",
  "status": "completed",
  "completedAt": "2026-12-28T10:15:42.510Z",
  "createdAt": "2026-12-28T10:15:42.510Z",
  "updatedAt": "2026-12-28T10:15:42.510Z"
}
```
