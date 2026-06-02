# Zyra AI — Counselor Student Action Center

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| State | TanStack React Query (server state), Zustand (client state) |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB via Mongoose (in-process `mongodb-memory-server` if no `MONGO_URI` set) |
| Validation | Zod |
| Real-time | Server-Sent Events (SSE) |
| Logging | Morgan (HTTP request logger with request ID token) |
| Tests | Vitest, Supertest (backend), React Testing Library (frontend) |

---

## Setup & Run

### Prerequisites
- Node.js 18+
- pnpm (`npm install -g pnpm`)
- MongoDB (optional — app auto-starts an in-process instance if `MONGO_URI` is not set)

### Backend

```bash
cd backend
pnpm install
pnpm dev        # runs on http://localhost:3001
```

On first boot the server seeds the database with mock data automatically.

To use a real MongoDB instance:
```bash
MONGO_URI=mongodb://localhost:27017/zyra-ai pnpm dev
```

To re-seed manually:
```bash
pnpm seed
```

### Frontend

```bash
cd frontend
pnpm install
pnpm dev        # runs on http://localhost:5173
```

Vite proxies `/students`, `/tasks`, and `/sse` to the backend — no CORS config needed in the browser.

---

## Tests

```bash
cd backend  && pnpm test   # 8 tests — route integration tests (MongoMemoryServer)
cd frontend && pnpm test   # 8 tests — component + behaviour tests (jsdom)
```

---

## API Contract

### `GET /students/:id/action-center`

Returns the full action center payload for a student.

**Params:** `id` — student ID (e.g. `stu_001`)

**Response `200`:**
```json
{
  "student": {
    "id": "stu_001",
    "name": "Maya Patel",
    "grade": 11,
    "gpa": 3.2,
    "email": "maya.patel@school.edu",
    "counselorId": "csl_001",
    "enrollmentStatus": "at_risk"
  },
  "tasks": [...],
  "messages": [...],
  "urgencyLevel": "critical",
  "unreadMessageCount": 2,
  "summary": {
    "totalTasks": 5,
    "todoTasks": 3,
    "overdueTasks": 2,
    "completedTasks": 1
  }
}
```

`urgencyLevel` is computed server-side from overdue tasks, urgent-priority incomplete tasks, unread messages, and enrollment status.

**Response `404`:** `{ "error": "Student not found" }`

---

### `PATCH /tasks/:taskId/status`

Updates a task's status. Validated with Zod; emits an SSE event to subscribed clients on success.

**Body:**
```json
{ "status": "in_progress" }
```

Valid values: `todo` | `in_progress` | `completed`

**Response `200`:** `{ "task": { ...updatedTask } }`

**Response `400`:** `{ "error": "status: Invalid enum value..." }` (Zod message)

**Response `404`:** `{ "error": "Task not found" }`

---

### `GET /sse/:studentId`

Server-Sent Events stream. Connect once per student view; the client receives `task_updated` events whenever a task for that student is patched.

**Events:**
```
event: connected
data: {}

event: task_updated
data: { "task": { ...updatedTask } }

: heartbeat   (every 25s, keeps connection alive)
```

---

## Architecture

```
zyra-ai/
├── backend/
│   └── src/
│       ├── db/
│       │   ├── connect.ts       # Mongoose connection; spins up MongoMemoryServer if MONGO_URI unset
│       │   └── seed.ts          # Idempotent seed from mockData; also runnable via `pnpm seed`
│       ├── models/              # Mongoose schemas: Student, Task, Message
│       ├── middleware/
│       │   └── validate.ts      # Generic Zod body-validation middleware
│       ├── sse/
│       │   └── manager.ts       # In-memory Map of studentId → Set<Response>; emit() fans out
│       ├── routes/
│       │   ├── students.ts      # GET /students/:id/action-center
│       │   ├── tasks.ts         # PATCH /tasks/:taskId/status → DB update → SSE emit
│       │   └── sse.ts           # GET /sse/:studentId — opens SSE stream
│       ├── data/mockData.ts     # Source of truth for seed data
│       └── __tests__/           # Vitest + Supertest integration tests
│
└── frontend/
    └── src/
        ├── store/
        │   └── useStudentStore.ts    # Zustand: selectedStudentId + sseConnected
        ├── hooks/
        │   ├── useActionCenter.ts    # useQuery (fetch) + useMutation (optimistic task update)
        │   └── useSSE.ts             # EventSource → invalidates React Query cache on task_updated
        ├── api/client.ts             # Thin fetch wrapper
        ├── components/
        │   ├── StudentProfile.tsx    # Avatar (initials computed), stats, urgency + enrollment badges
        │   ├── TaskList.tsx          # Filter tabs (All/Overdue/To Do/In Progress/Completed)
        │   ├── TaskItem.tsx          # Per-task card: priority/status/overdue badges, status actions
        │   ├── MessagesPanel.tsx     # Unread count badge, blue-dot per unread message
        │   └── UrgencyBadge.tsx      # Color-coded pill: low/medium/high/critical
        ├── types/index.ts            # Shared TypeScript interfaces (mirrors backend types)
        └── __tests__/               # Vitest + React Testing Library component tests
```

**Key decisions:**

- **No external MongoDB required in dev** — `connectDB` detects a missing `MONGO_URI` and boots `MongoMemoryServer` in-process. Data resets on restart; set `MONGO_URI` for persistence.
- **Optimistic updates** — `useUpdateTaskStatus` writes the new status to the React Query cache immediately, then rolls back on error and refetches on settle. Task buttons respond instantly.
- **SSE over WebSockets** — unidirectional push (server → client) is all that's needed here. SSE is simpler, works over standard HTTP, and stays alive through Vite's proxy without extra config.
- **Urgency computed server-side** — `urgencyLevel` is derived from overdue tasks, urgent-priority incomplete tasks, unread message count, and `enrollmentStatus`. Frontend just renders it.
- **Zustand scope** — only truly global UI state lives in the store: which student is selected, and whether the SSE stream is connected (drives the "Live" indicator). Everything else is local or in React Query.
- **Zod on the boundary** — validation runs only at the API boundary (`PATCH /tasks/:taskId/status`). Internal code trusts TypeScript types.

---

## Observability (task-2)

Every request passes through two middleware layers added in `task-2`:

**`requestId`** — runs before all routes. Generates a `crypto.randomUUID()` (UUIDv4) if the caller did not supply an `X-Request-ID` header; otherwise echoes the caller's value. Attaches the ID to `req.requestId` and sets it as a response header. This lets you correlate a frontend network tab entry with a specific backend log line.

**`requestLogger`** — Morgan with a custom token `:request-id` that reads `req.requestId`. Log format:
```
[<uuid>] METHOD /path STATUS <ms>ms - <bytes>
```

**`errorHandler`** — catches any error that reaches the end of the middleware chain (i.e. unhandled throws inside route handlers). Logs the full stack trace prefixed with the request ID, then responds:
```json
{ "error": "Internal server error", "requestId": "<uuid>" }
```
This means every 500 the client receives is traceable to a specific log line without exposing internal details.

---

## Performance decisions & tradeoffs

### Frontend

| Decision | Benefit | Tradeoff |
|---|---|---|
| **React Query `staleTime: 30s`** | Prevents redundant refetches when switching back to a student tab quickly | Data can be up to 30 s stale without SSE; SSE invalidation covers this gap |
| **Optimistic task updates** | Status buttons feel instant; no loading spinner on every click | Adds rollback complexity; visible flicker if the server rejects the update |
| **SSE invalidation instead of merging** | Simple — invalidating the query lets React Query do a fresh fetch; no manual merge logic | One extra round-trip per task update; acceptable at this scale |
| **Zustand for global state only** | Keeps component tree clean; no prop drilling for `selectedStudentId` | Adds a store dependency; overkill if the app stays single-page |

### Backend

| Decision | Benefit | Tradeoff |
|---|---|---|
| **`Promise.all` for task + message queries** | Both DB reads run in parallel; halves latency vs sequential awaits | Both queries consume a connection slot simultaneously — fine for low concurrency |
| **`.lean()` on all Mongoose queries** | Returns plain JS objects instead of full Mongoose documents; faster serialisation, lower memory | No Mongoose document methods available (not needed here) |
| **`studentId` index on Task + Message** | Fast filter by student on every action-center request | Small index overhead on writes — negligible for this data volume |
| **Urgency computed on read (not stored)** | Always accurate; no stale computed fields | Recomputed on every request — trivially cheap with in-memory/indexed data |
| **SSE over WebSockets** | No handshake upgrade, works through Vite proxy, automatic reconnect built into `EventSource` | Server-to-client only; client cannot push over the same channel |
| **In-process `MongoMemoryServer` as dev fallback** | Zero local MongoDB install required; full Mongoose code path exercised | Starts a real `mongod` subprocess — adds ~5 s to cold boot; data lost on restart |

---

## Running tests & capturing output

```bash
# Backend — 12 tests across 3 files
cd backend && pnpm test

# Frontend — 12 tests across 3 files
cd frontend && pnpm test
```

To capture a log for submission:
```bash
cd backend  && pnpm test 2>&1 | tee backend-test-output.txt
cd frontend && pnpm test 2>&1 | tee frontend-test-output.txt
```

Or take a screenshot of the terminal after running `pnpm test` in each directory — the final summary line shows `Tests X passed (X)`.

### Output

![Test output](OUTPUT_CLI.png)

Backend: **12 passed** (3 files — `students`, `tasks`, `middleware`)  
Frontend: **12 passed** (3 files — `MessagesPanel`, `UrgencyBadge`, `TaskItem`)

> The `stderr` block in the backend output is expected — it's the `errorHandler` middleware logging the intentional error thrown by the `/boom` test route.
