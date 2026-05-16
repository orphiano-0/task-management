import { useEffect, useRef, useState } from "react";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";

export default function TaskItem({ task, onDelete, onEdit, onToggle }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  function handleEdit() {
    setIsMenuOpen(false);
    onEdit(task);
  }

  function handleDelete() {
    setIsMenuOpen(false);
    onDelete(task);
  }

  return (
    <li
      className={`relative grid min-h-[98px] gap-4 rounded-lg border border-l-4 p-4 pl-3.5 transition hover:-translate-y-px hover:border-[#c8d7d0] hover:shadow-[0_10px_24px_rgba(28,42,36,0.07)] md:grid-cols-[112px_minmax(0,1fr)_auto] md:items-center ${isMenuOpen ? "z-30" : "z-0"} ${
        task.completed
          ? "border-[#dbe5e0] border-l-[#9a7137] bg-[#fbf7ef]"
          : "border-[#dbe5e0] border-l-[#207557] bg-white"
      }`}
    >
      <label
        className={`inline-flex w-fit min-w-[94px] items-center gap-2 rounded-full border px-2.5 py-1.5 text-[0.84rem] font-black ${
          task.completed
            ? "border-[#ead9bd] bg-[#fff7e8] text-[#8b612a]"
            : "border-[#cbe3d6] bg-[#edf8f2] text-[#17684e]"
        }`}
      >
        <input
          className="h-4 w-4 accent-[#207557]"
          checked={task.completed}
          onChange={() => onToggle(task)}
          type="checkbox"
          aria-label={`Mark ${task.title} as ${task.completed ? "active" : "inactive"}`}
        />
        <span>{task.completed ? "Inactive" : "Active"}</span>
      </label>

      <div>
        <h3
          className={`mb-1.5 text-[1.03rem] leading-snug font-black ${
            task.completed ? "text-[#39443f] line-through" : "text-[#17211d]"
          }`}
        >
          {task.title}
        </h3>
        {task.description ? (
          <p className="m-0 [overflow-wrap:anywhere] text-[#53615c]">{task.description}</p>
        ) : (
          <p className="m-0 text-[#7a8581] italic">No description added.</p>
        )}
      </div>

      <div className="relative justify-self-start md:justify-self-end" ref={menuRef}>
        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-[7px] border border-[#cbd8d2] bg-white text-[#22312c] transition hover:border-[#b9cac2] hover:bg-[#eef4f1] active:translate-y-px"
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          aria-label={`More actions for ${task.title}`}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          title="More actions"
        >
          <MoreVertical aria-hidden="true" size={18} strokeWidth={2.6} />
        </button>

        {isMenuOpen ? (
          <div
            className="absolute right-0 z-50 mt-2 w-36 overflow-hidden rounded-lg border border-[#cbd8d2] bg-white py-1 shadow-[0_16px_36px_rgba(28,42,36,0.14)]"
            role="menu"
          >
            <button
              className="flex min-h-10 w-full items-center gap-2 px-3 text-left font-bold text-[#22312c] transition hover:bg-[#eef4f1]"
              type="button"
              onClick={handleEdit}
              role="menuitem"
            >
              <Pencil aria-hidden="true" size={15} strokeWidth={2.4} />
              Edit
            </button>
            <button
              className="flex min-h-10 w-full items-center gap-2 px-3 text-left font-bold text-[#b42318] transition hover:bg-[#fff4f2]"
              type="button"
              onClick={handleDelete}
              role="menuitem"
            >
              <Trash2 aria-hidden="true" size={15} strokeWidth={2.4} />
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </li>
  );
}
