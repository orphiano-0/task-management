import TaskItem from "./TaskItem.jsx";

export default function TaskList({ isLoading, tasks, onDelete, onEdit, onToggle }) {
  if (isLoading) {
    return <p className="mt-[18px] rounded-lg bg-[#f2f6f4] p-3.5">Loading tasks...</p>;
  }

  if (tasks.length === 0) {
    return (
      <p className="mt-[18px] rounded-lg bg-[#f2f6f4] p-3.5">
        No tasks match the current search and filter.
      </p>
    );
  }

  return (
    <ul className="mt-[18px] grid list-none gap-2.5 p-0">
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
