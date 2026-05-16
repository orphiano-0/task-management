const express = require("express");
const {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  updateTask
} = require("../db");

const router = express.Router();
const allowedStatuses = new Set(["all", "active", "inactive"]);
const defaultPageSize = 5;
const maxPageSize = 50;

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateTaskDetails(body, { partial = false } = {}) {
  const errors = {};
  const hasTitle = Object.hasOwn(body, "title");
  const hasDescription = Object.hasOwn(body, "description");
  const hasCompleted = Object.hasOwn(body, "completed");
  const details = {};

  if (!partial || hasTitle) {
    const title = normalizeText(body.title);

    if (!title) {
      errors.title = "Task title is required.";
    } else if (title.length > 120) {
      errors.title = "Task title must be 120 characters or fewer.";
    } else {
      details.title = title;
    }
  }

  if (!partial || hasDescription) {
    const description = normalizeText(body.description);

    if (description.length > 500) {
      errors.description = "Description must be 500 characters or fewer.";
    } else {
      details.description = description;
    }
  }

  if (hasCompleted) {
    if (typeof body.completed !== "boolean") {
      errors.completed = "Completed must be true or false.";
    } else {
      details.completed = body.completed;
    }
  }

  return { details, errors };
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function parsePositiveInteger(value, fallback) {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

router.get("/", (req, res) => {
  const search = normalizeText(req.query.search);
  const status = normalizeText(req.query.status || "all").toLowerCase();
  const page = parsePositiveInteger(req.query.page, 1);
  const pageSize = parsePositiveInteger(req.query.pageSize, defaultPageSize);

  if (!allowedStatuses.has(status)) {
    return res.status(400).json({
      message: "Invalid status filter.",
      errors: { status: "Use all, active, or inactive." }
    });
  }

  if (!page || !pageSize || pageSize > maxPageSize) {
    return res.status(400).json({
      message: "Invalid pagination.",
      errors: { pagination: `Use positive integers and a page size of ${maxPageSize} or fewer.` }
    });
  }

  return res.json(listTasks({ search, status, page, pageSize }));
});

router.get("/:id", (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: "Invalid task id." });
  }

  const task = getTaskById(id);

  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.json({ task });
});

router.post("/", (req, res) => {
  const { details, errors } = validateTaskDetails(req.body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please fix the task details.", errors });
  }

  const task = createTask(details);
  return res.status(201).json({ task });
});

router.patch("/:id", (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: "Invalid task id." });
  }

  const { details, errors } = validateTaskDetails(req.body, { partial: true });

  if (Object.keys(details).length === 0) {
    errors.request = "Provide at least one task field to update.";
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Please fix the task details.", errors });
  }

  const task = updateTask(id, details);

  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.json({ task });
});

router.delete("/:id", (req, res) => {
  const id = parseId(req.params.id);

  if (!id) {
    return res.status(400).json({ message: "Invalid task id." });
  }

  if (!deleteTask(id)) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.status(204).send();
});

module.exports = router;
