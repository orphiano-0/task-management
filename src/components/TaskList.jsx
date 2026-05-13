import TaskItem from "./TaskItem.jsx";

export default function TaskList({ isLoading, tasks, onDelete, onEdit, onToggle }) {
  if (isLoading) {
    return <p className="status-message">Loading tasks...</p>;
  }

  if (tasks.length === 0) {
    return <p className="status-message">No tasks match the current search and filter.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onDelete={onDelete}
          onEdit={onEdit}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}
