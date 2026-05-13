import { useCallback, useEffect, useMemo, useState } from "react";
import { createTask, deleteTask, fetchTasks, updateTask } from "./api/tasks.js";
import TaskFilters from "./components/TaskFilters.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [editingTask, setEditingTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  );

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const nextTasks = await fetchTasks({ search, status });
      setTasks(nextTasks);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleSubmitTask(payload) {
    setIsSaving(true);
    setError("");

    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
        setEditingTask(null);
      } else {
        await createTask(payload);
      }

      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleTask(task) {
    setError("");

    try {
      await updateTask(task.id, { completed: !task.completed });
      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleDeleteTask(id) {
    setError("");

    try {
      await deleteTask(id);

      if (editingTask?.id === id) {
        setEditingTask(null);
      }

      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Fullstack practical exam - Mayan Solutions</p>
          <h1>Task Manager</h1>
          <p>
            Manage tasks with a React frontend, Express API, and SQLite
            persistence.
          </p>
        </div>

        <div className="stats-panel" aria-label="Current task totals">
          <span>{tasks.length}</span>
          <p>shown</p>
          <span>{completedCount}</span>
          <p>inactive</p>
        </div>
      </section>

      <section className="workspace">
        <TaskForm
          editingTask={editingTask}
          isSaving={isSaving}
          onCancelEdit={() => setEditingTask(null)}
          onSubmit={handleSubmitTask}
        />

        <section className="tasks-panel">
          <TaskFilters
            search={search}
            status={status}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
          />

          {error ? <p className="error-message">{error}</p> : null}

          <TaskList
            isLoading={isLoading}
            tasks={tasks}
            onDelete={handleDeleteTask}
            onEdit={setEditingTask}
            onToggle={handleToggleTask}
          />
        </section>
      </section>
    </main>
  );
}
