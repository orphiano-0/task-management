import { useCallback, useEffect, useMemo, useState } from "react";
import { createTask, deleteTask, fetchTasks, updateTask } from "./api/tasks.js";
import TaskFilters from "./components/TaskFilters.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";
import TaskPagination from "./components/TaskPagination.jsx";

const pageSize = 5;
const undoTimeoutMs = 5000;
const defaultPagination = {
  page: 1,
  pageSize,
  totalItems: 0,
  totalPages: 1,
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState(defaultPagination);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [editingTask, setEditingTask] = useState(null);
  const [recentlyDeletedTask, setRecentlyDeletedTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [error, setError] = useState("");

  const completedCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  );

  const loadTasks = useCallback(
    async (requestedPage = page) => {
      setIsLoading(true);
      setError("");

      try {
        const data = await fetchTasks({
          search,
          status,
          page: requestedPage,
          pageSize,
        });
        setTasks(data.tasks);
        setPagination(data.pagination);

        if (data.pagination.page !== requestedPage) {
          setPage(data.pagination.page);
        }
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsLoading(false);
      }
    },
    [page, search, status],
  );

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    if (!recentlyDeletedTask) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setRecentlyDeletedTask(null);
    }, undoTimeoutMs);

    return () => window.clearTimeout(timeoutId);
  }, [recentlyDeletedTask]);

  async function handleSubmitTask(payload) {
    setIsSaving(true);
    setError("");

    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
        setEditingTask(null);
        await loadTasks();
      } else {
        await createTask(payload);
        setPage(1);
        await loadTasks(1);
      }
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

  async function handleDeleteTask(task) {
    setError("");

    try {
      await deleteTask(task.id);
      setRecentlyDeletedTask(task);

      if (editingTask?.id === task.id) {
        setEditingTask(null);
      }

      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleUndoDelete() {
    if (!recentlyDeletedTask) {
      return;
    }

    setIsRestoring(true);
    setError("");

    try {
      await createTask({
        title: recentlyDeletedTask.title,
        description: recentlyDeletedTask.description,
        completed: recentlyDeletedTask.completed,
      });
      setRecentlyDeletedTask(null);
      setPage(1);
      await loadTasks(1);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsRestoring(false);
    }
  }

  function handleSearchChange(nextSearch) {
    setSearch(nextSearch);
    setPage(1);
  }

  function handleStatusChange(nextStatus) {
    setStatus(nextStatus);
    setPage(1);
  }

  function handleClearFilters() {
    setSearch("");
    setStatus("all");
    setPage(1);
  }

  const hasActiveFilters = Boolean(search.trim()) || status !== "all";

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-9 pb-14 text-[#17211d]">
      <section className="mb-7 grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
        <div>
          <p className="m-0 text-[0.76rem] font-black tracking-[0.08em] text-[#21795b] uppercase">
            Fullstack practical exam - Mayan Solutions
          </p>
          <h1 className="mt-1 mb-2.5 text-5xl leading-[0.95] font-black tracking-normal text-[#0f2d22] sm:text-[4.25rem]">
            Task Manager
          </h1>
          <p className="m-0 max-w-[640px] text-[1.02rem] text-[#53605b]">
            Manage tasks with a React frontend, Express API, and SQLite
            persistence.
          </p>
        </div>

        <div
          className="grid gap-2.5 rounded-lg border border-[#d4dfda] bg-white/85 p-3 shadow-[0_16px_42px_rgba(28,42,36,0.08)] sm:grid-cols-2 lg:grid-cols-1"
          aria-label="Current task totals"
        >
          <div className="flex min-h-14 items-center justify-between gap-4 rounded-[7px] border border-[#e1e8e4] bg-[#fbfcfc] px-3 py-2.5">
            <span className="text-4xl leading-none font-black text-[#102c22]">
              {pagination.totalItems}
            </span>
            <p className="m-0 text-right text-xs font-black text-[#64716c] uppercase">
              Matching tasks
            </p>
          </div>
          <div className="flex min-h-14 items-center justify-between gap-4 rounded-[7px] border border-[#e1e8e4] bg-[#fbfcfc] px-3 py-2.5">
            <span className="text-4xl leading-none font-black text-[#102c22]">
              {completedCount}
            </span>
            <p className="m-0 text-right text-xs font-black text-[#64716c] uppercase">
              Inactive on page
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-[22px] lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start">
        <TaskForm
          editingTask={editingTask}
          isSaving={isSaving}
          onCancelEdit={() => setEditingTask(null)}
          onSubmit={handleSubmitTask}
        />

        <section className="min-h-[520px] rounded-lg border border-[#d4dfda] bg-white/90 p-[18px] shadow-[0_18px_48px_rgba(28,42,36,0.09)]">
          <TaskFilters
            canClearFilters={hasActiveFilters}
            search={search}
            status={status}
            onClearFilters={handleClearFilters}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
          />

          {error ? (
            <p className="mt-[18px] rounded-lg border border-[#f2c8c3] bg-[#fff4f2] p-3.5 font-bold text-[#b42318]">
              {error}
            </p>
          ) : null}

          {recentlyDeletedTask ? (
            <div
              className="mt-3.5 flex flex-col gap-3 rounded-lg border border-l-4 border-[#c8ded2] border-l-[#207557] bg-[#f3faf6] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
              role="status"
            >
              <p className="m-0 text-[#22312c]">
                Deleted <strong>{recentlyDeletedTask.title}</strong>. Undo
                expires in 5 seconds.
              </p>
              <button
                className="min-h-10 min-w-[86px] rounded-[7px] border border-[#cbd8d2] bg-white px-3.5 font-black text-[#22312c] transition hover:border-[#b9cac2] hover:bg-[#eef4f1] active:translate-y-px disabled:opacity-60"
                type="button"
                onClick={handleUndoDelete}
                disabled={isRestoring}
              >
                {isRestoring ? "Restoring..." : "Undo"}
              </button>
            </div>
          ) : null}

          <TaskList
            isLoading={isLoading}
            tasks={tasks}
            onDelete={handleDeleteTask}
            onEdit={setEditingTask}
            onToggle={handleToggleTask}
          />

          <TaskPagination pagination={pagination} onPageChange={setPage} />
        </section>
      </section>
    </main>
  );
}
