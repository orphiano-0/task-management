import { ChevronLeft, ChevronRight } from "lucide-react";

function getVisiblePages(currentPage, totalPages) {
  const pages = new Set([1, totalPages]);

  for (let page = currentPage - 1; page <= currentPage + 1; page += 1) {
    if (page >= 1 && page <= totalPages) {
      pages.add(page);
    }
  }

  return Array.from(pages).sort((first, second) => first - second);
}

export default function TaskPagination({ pagination, onPageChange }) {
  if (pagination.totalItems === 0) {
    return null;
  }

  const visiblePages = getVisiblePages(pagination.page, pagination.totalPages);
  let lastPage = 0;

  return (
    <nav
      className="mt-[18px] flex flex-col gap-3.5 border-t border-[#e2e9e5] pt-4 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Task list pagination"
    >
      <p className="m-0 text-sm font-extrabold text-[#65736e]">
        Page {pagination.page} of {pagination.totalPages}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-[7px] border border-[#cbd8d2] bg-white px-2 font-black text-[#22312c] transition hover:border-[#b9cac2] hover:bg-[#eef4f1] active:translate-y-px disabled:opacity-45"
          type="button"
          onClick={() => onPageChange(pagination.page - 1)}
          disabled={pagination.page === 1}
          aria-label="Previous page"
          title="Previous page"
        >
          <ChevronLeft aria-hidden="true" size={18} strokeWidth={2.6} />
        </button>

        {visiblePages.map((page) => {
          const needsGap = page - lastPage > 1;
          lastPage = page;

          return (
            <span className="flex items-center gap-1.5" key={page}>
              {needsGap ? (
                <span className="inline-flex min-h-10 items-center font-black text-[#7b8783]">...</span>
              ) : null}
              <button
                className={`min-h-10 min-w-10 rounded-[7px] border px-3 font-black transition active:translate-y-px ${
                  page === pagination.page
                    ? "border-[#207557] bg-[#207557] text-white"
                    : "border-[#cbd8d2] bg-white text-[#22312c] hover:border-[#b9cac2] hover:bg-[#eef4f1]"
                }`}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={page === pagination.page ? "page" : undefined}
              >
                {page}
              </button>
            </span>
          );
        })}

        <button
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-[7px] border border-[#cbd8d2] bg-white px-2 font-black text-[#22312c] transition hover:border-[#b9cac2] hover:bg-[#eef4f1] active:translate-y-px disabled:opacity-45"
          type="button"
          onClick={() => onPageChange(pagination.page + 1)}
          disabled={pagination.page === pagination.totalPages}
          aria-label="Next page"
          title="Next page"
        >
          <ChevronRight aria-hidden="true" size={18} strokeWidth={2.6} />
        </button>
      </div>
    </nav>
  );
}
