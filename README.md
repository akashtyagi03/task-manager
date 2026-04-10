# Task Manager

A full stack Task Manager app built with React (frontend) and Node.js/Express (backend).

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **Storage**: In-memory (no database required)

---

## Setup & Run

### Prerequisites
- Node.js v18+
- npm

---

### 1. Backend

```bash
cd backend
npm install
npm start
```

Server runs at: `http://localhost:3001`

---

### 2. Frontend

Open a **new terminal**:

```bash
cd frontend
npm install
npm run dev
```

App runs at: `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint       | Description          |
|--------|----------------|----------------------|
| GET    | /tasks         | Get all tasks        |
| POST   | /tasks         | Create a new task    |
| PATCH  | /tasks/:id     | Update task (title or status) |
| DELETE | /tasks/:id     | Delete a task        |

### Request / Response Examples

**POST /tasks**
```json
// Request body
{ "title": "Buy groceries" }

// Response
{ "success": true, "data": { "id": "...", "title": "Buy groceries", "completed": false, "createdAt": "..." } }
```

**PATCH /tasks/:id**
```json
// Toggle complete
{ "completed": true }

// Edit title
{ "title": "New title" }
```

---

## Features

- ✅ View all tasks
- ✅ Add a new task (with validation)
- ✅ Mark task as completed / incomplete
- ✅ Delete a task
- ✅ Edit task title (inline)
- ✅ Filter by All / Active / Completed
- ✅ Loading and error states
- ✅ Optimistic UI updates

---

## Assumptions & Trade-offs

- **In-memory storage**: Tasks reset on server restart. This is acceptable per the assignment spec. For persistence, a simple JSON file or SQLite could be added.
- **No auth**: Single-user app as specified.
- **Optimistic updates**: The UI updates instantly and rolls back on failure for a snappy feel.
- **Vite** used instead of CRA for faster dev server startup.
