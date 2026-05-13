const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    const message = data.message || "The request could not be completed.";
    const error = new Error(message);
    error.details = data.errors || {};
    throw error;
  }

  return data;
}

export async function fetchTasks({ search, status }) {
  const params = new URLSearchParams();

  if (search) {
    params.set("search", search);
  }

  if (status && status !== "all") {
    params.set("status", status);
  }

  const query = params.toString();
  const data = await request(`/tasks${query ? `?${query}` : ""}`);
  return data.tasks;
}

export async function createTask(payload) {
  const data = await request("/tasks", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  return data.task;
}

export async function updateTask(id, payload) {
  const data = await request(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });

  return data.task;
}

export async function deleteTask(id) {
  await request(`/tasks/${id}`, { method: "DELETE" });
}
