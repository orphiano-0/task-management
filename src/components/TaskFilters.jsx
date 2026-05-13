const filters = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" }
];

export default function TaskFilters({ search, status, onSearchChange, onStatusChange }) {
  return (
    <section className="toolbar" aria-label="Task search and filters">
      <label className="search-field">
        <span>Search by name</span>
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          type="search"
          placeholder="Search task title"
        />
      </label>

      <div className="segmented-control" aria-label="Filter tasks by status">
        {filters.map((filter) => (
          <button
            key={filter.value}
            className={status === filter.value ? "active" : ""}
            type="button"
            onClick={() => onStatusChange(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </section>
  );
}
