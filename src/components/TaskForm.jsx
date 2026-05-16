import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: ""
};

export default function TaskForm({ editingTask, isSaving, onCancelEdit, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const fieldClass =
    "w-full rounded-[7px] border border-[#cad8d1] bg-[#fbfcfc] p-3 text-[#17211d] outline-none transition placeholder:font-semibold placeholder:text-[#77827e] focus:border-[#207557] focus:bg-white focus:shadow-[0_0_0_3px_rgba(32,117,87,0.16)] aria-[invalid=true]:border-[#b42318]";
  const labelClass = "grid gap-1.5 text-sm font-extrabold text-[#22312c]";

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title,
        description: editingTask.description
      });
    } else {
      setForm(emptyForm);
    }

    setErrors({});
  }, [editingTask]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!form.title.trim()) {
      nextErrors.title = "Task title is required.";
    }

    if (form.title.trim().length > 120) {
      nextErrors.title = "Task title must be 120 characters or fewer.";
    }

    if (form.description.trim().length > 500) {
      nextErrors.description = "Description must be 500 characters or fewer.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit({
      title: form.title.trim(),
      description: form.description.trim()
    });

    if (!editingTask) {
      setForm(emptyForm);
    }
  }

  return (
    <form
      className="grid gap-4 rounded-lg border border-[#d4dfda] bg-white/90 p-5 shadow-[0_18px_48px_rgba(28,42,36,0.09)] lg:sticky lg:top-5"
      onSubmit={handleSubmit}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="m-0 text-[0.76rem] font-black tracking-[0.08em] text-[#21795b] uppercase">
            {editingTask ? "Editing task" : "New task"}
          </p>
          <h2 className="mt-0.5 text-[1.42rem] leading-tight font-black text-[#17211d]">
            {editingTask ? "Update task details" : "Add a task"}
          </h2>
        </div>

        {editingTask ? (
          <button
            className="min-h-10 rounded-[7px] border border-[#cbd8d2] bg-white px-3.5 font-black text-[#22312c] transition hover:border-[#b9cac2] hover:bg-[#eef4f1] active:translate-y-px"
            type="button"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        ) : null}
      </div>

      <div className="grid gap-4">
        <label className={labelClass}>
          <span>Task title</span>
          <input
            className={fieldClass}
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="Example: Finish CRUD API"
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title ? <small className="font-bold text-[#b42318]">{errors.title}</small> : null}
        </label>

        <label className={labelClass}>
          <span>Description</span>
          <textarea
            className={`${fieldClass} min-h-28 resize-y`}
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="Add useful task details"
            rows="4"
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description ? <small className="font-bold text-[#b42318]">{errors.description}</small> : null}
        </label>

        <button
          className="min-h-11 rounded-[7px] bg-[#207557] px-4 font-black text-white shadow-[0_10px_22px_rgba(32,117,87,0.2)] transition hover:bg-[#185f47] active:translate-y-px disabled:opacity-60"
          type="submit"
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : editingTask ? "Save Changes" : "Add Task"}
        </button>
      </div>
    </form>
  );
}
