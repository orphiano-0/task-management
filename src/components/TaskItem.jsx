export default function TaskItem({ task, onDelete, onEdit, onToggle }) {
  return (
    <li className={`task-card ${task.completed ? "is-complete" : ""}`}>
      <label className="task-check">
        <input
          checked={task.completed}
          onChange={() => onToggle(task)}
          type="checkbox"
          aria-label={`Mark ${task.title} as ${task.completed ? "active" : "inactive"}`}
        />
        <span>{task.completed ? "Inactive" : "Active"}</span>
      </label>

      <div className="task-content">
        <h3>{task.title}</h3>
        {task.description ? <p>{task.description}</p> : <p className="muted">No description added.</p>}
      </div>

      <div className="task-actions">
        <button type="button" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="danger-button" type="button" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
