import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  description: ""
};

export default function TaskForm({ editingTask, isSaving, onCancelEdit, onSubmit }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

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
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <p className="eyebrow">{editingTask ? "Editing task" : "New task"}</p>
          <h2>{editingTask ? "Update task details" : "Add a task"}</h2>
        </div>

        {editingTask ? (
          <button className="ghost-button" type="button" onClick={onCancelEdit}>
            Cancel
          </button>
        ) : null}
      </div>

      <label>
        <span>Task title</span>
        <input
          value={form.title}
          onChange={(event) => updateField("title", event.target.value)}
          placeholder="Example: Finish CRUD API"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title ? <small>{errors.title}</small> : null}
      </label>

      <label>
        <span>Description</span>
        <textarea
          value={form.description}
          onChange={(event) => updateField("description", event.target.value)}
          placeholder="Add useful task details"
          rows="4"
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description ? <small>{errors.description}</small> : null}
      </label>

      <button className="primary-button" type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : editingTask ? "Save Changes" : "Add Task"}
      </button>
    </form>
  );
}
