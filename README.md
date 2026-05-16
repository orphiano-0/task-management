# Fullstack Task Manager

A practical-exam task management app built with React/Vite, Express, and SQLite. It supports creating, editing, deleting, searching, filtering, and toggling tasks between active and inactive states.

## Tech Stack

- Frontend: React with Vite
- Backend: Express/Node.js
- Database: SQLite using `better-sqlite3`
- API style: REST JSON endpoints

## Features

- Add a task with title and description
- Mark a task as active or inactive
- Edit task title and description
- Delete tasks
- Undo the most recent task delete
- Search tasks by title
- Filter tasks by All, Active, or Inactive
- Clear the active search and status filters
- Paginate filtered task results
- Search and filter work together
- Client-side and server-side validation
- Persistent data stored in `server/data/tasks.sqlite`

## Setup

```bash
npm install
```

## Run the Application

Start the backend and frontend together:

```bash
npm run dev
```

Open the frontend:

```text
http://localhost:5173
```

The API runs at:

```text
http://localhost:3001
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/tasks?search=term&status=all&page=1&pageSize=5` | List paginated tasks with optional search and status filter |
| `GET` | `/api/tasks/:id` | Get one task |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update title, description, or completed state |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Status filter values are:

- `all`
- `active` for incomplete tasks
- `inactive` for completed tasks

Pagination defaults to page `1` and page size `5`. The maximum page size is `50`.

Example create request:

```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Build task manager","description":"Finish the practical exam app"}'
```

## Validation Rules

- Task title is required
- Task title must be 120 characters or fewer
- Description must be 500 characters or fewer
- Completed must be a boolean when provided

## Checks

Run the API smoke test:

```bash
npm run test:api
```

Build the frontend:

```bash
npm run build
```
