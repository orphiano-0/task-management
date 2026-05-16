const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

const dataDirectory = path.join(__dirname, "data");
const databasePath = process.env.DATABASE_PATH || path.join(dataDirectory, "tasks.sqlite");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

function toTask(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function listTasks({ search = "", status = "all", page = 1, pageSize = 5 } = {}) {
  const clauses = [];
  const params = {};

  if (search.trim()) {
    clauses.push("LOWER(title) LIKE @search");
    params.search = `%${search.trim().toLowerCase()}%`;
  }

  if (status === "active") {
    clauses.push("completed = 0");
  }

  if (status === "inactive") {
    clauses.push("completed = 1");
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const total = db.prepare(`SELECT COUNT(*) AS count FROM tasks ${where}`).get(params).count;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const resolvedPage = Math.min(page, totalPages);
  const offset = (resolvedPage - 1) * pageSize;

  const rows = db
    .prepare(
      `SELECT id, title, description, completed, created_at, updated_at
       FROM tasks
       ${where}
       ORDER BY created_at DESC, id DESC
       LIMIT @pageSize OFFSET @offset`
    )
    .all({ ...params, pageSize, offset });

  return {
    tasks: rows.map(toTask),
    pagination: {
      page: resolvedPage,
      pageSize,
      totalItems: total,
      totalPages
    }
  };
}

function getTaskById(id) {
  const row = db
    .prepare(
      `SELECT id, title, description, completed, created_at, updated_at
       FROM tasks
       WHERE id = ?`
    )
    .get(id);

  return row ? toTask(row) : null;
}

function createTask({ title, description = "", completed = false }) {
  const result = db
    .prepare(
      `INSERT INTO tasks (title, description, completed)
       VALUES (@title, @description, @completed)`
    )
    .run({ title, description, completed: Number(completed) });

  return getTaskById(result.lastInsertRowid);
}

function updateTask(id, fields) {
  const current = getTaskById(id);

  if (!current) {
    return null;
  }

  const next = {
    title: fields.title ?? current.title,
    description: fields.description ?? current.description,
    completed: typeof fields.completed === "boolean" ? Number(fields.completed) : Number(current.completed),
    id
  };

  db.prepare(
    `UPDATE tasks
     SET title = @title,
         description = @description,
         completed = @completed,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = @id`
  ).run(next);

  return getTaskById(id);
}

function deleteTask(id) {
  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  return result.changes > 0;
}

module.exports = {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask
};
