import { RotateCcw } from "lucide-react";

const filters = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" }
];

export default function TaskFilters({
  canClearFilters,
  search,
  status,
  onClearFilters,
  onSearchChange,
  onStatusChange
}) {
  return (
    <section
      className="grid gap-3.5 border-b border-[#e2e9e5] pb-[18px] md:grid-cols-[minmax(240px,1fr)_auto_auto] md:items-end"
      aria-label="Task search and filters"
    >
      <label className="grid gap-1.5 text-sm font-extrabold text-[#22312c]">
        <span>Search by name</span>
        <input
          className="w-full rounded-[7px] border border-[#cad8d1] bg-[#fbfcfc] p-3 text-[#17211d] outline-none transition placeholder:font-semibold placeholder:text-[#77827e] focus:border-[#207557] focus:bg-white focus:shadow-[0_0_0_3px_rgba(32,117,87,0.16)]"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          type="search"
          placeholder="Search task title"
        />
      </label>

      <div
        className="grid grid-cols-3 rounded-lg border border-[#cbd8d2] bg-[#f2f6f4] p-1"
        aria-label="Filter tasks by status"
      >
        {filters.map((filter) => (
          <button
            key={filter.value}
            className={`min-h-9 rounded-[7px] px-3 font-black transition ${
              status === filter.value
                ? "bg-[#207557] text-white shadow-[0_8px_18px_rgba(32,117,87,0.2)]"
                : "text-[#22312c] hover:bg-[#e8f0ec]"
            }`}
            type="button"
            onClick={() => onStatusChange(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <button
        className="inline-flex min-h-10 min-w-[118px] items-center justify-center gap-2 rounded-[7px] border border-[#cbd8d2] bg-white px-3.5 font-black text-[#22312c] transition hover:border-[#b9cac2] hover:bg-[#eef4f1] active:translate-y-px disabled:opacity-45"
        type="button"
        onClick={onClearFilters}
        disabled={!canClearFilters}
      >
        <RotateCcw aria-hidden="true" size={16} strokeWidth={2.4} />
        Reset
      </button>
    </section>
  );
}
