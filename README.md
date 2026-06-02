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
