import { ChevronLeft, ChevronRight } from "lucide-react";

function getVisiblePages(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    pages.push("ellipsis-left");
  }

  for (let page = windowStart; page <= windowEnd; page += 1) {
    pages.push(page);
  }

  if (windowEnd < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalRecords,
  pageSize = 8,
  onPageChange,
  disabled = false,
  embedded = false,
}) {
  if (totalRecords <= 0 || totalPages <= 0) {
    return null;
  }

  const startRecord = (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalRecords);
  const visiblePages = getVisiblePages(currentPage, totalPages);

  const containerClassName = embedded
    ? "flex flex-col items-center justify-between gap-3 border-t border-sweety-border bg-sweety-surface/70 px-4 py-3.5 sm:flex-row sm:px-5"
    : "flex flex-col items-center justify-between gap-3 rounded-2xl border border-sweety-border bg-white px-4 py-3.5 shadow-[0_4px_16px_rgba(15,92,69,0.04)] sm:flex-row sm:px-5";

  return (
    <nav aria-label="Readings pagination" className={containerClassName}>
      <p className="m-0 text-xs text-sweety-muted">
        Showing{" "}
        <span className="font-bold text-sweety-forest">
          {startRecord}–{endRecord}
        </span>{" "}
        of{" "}
        <span className="font-bold text-sweety-forest">{totalRecords}</span>{" "}
        {totalRecords === 1 ? "reading" : "readings"}{" "}
        <span className="text-sweety-subtle">
          (Page {currentPage} of {totalPages})
        </span>
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          aria-label="Previous page"
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-sweety-border bg-white px-3 text-xs font-bold text-sweety-forest transition hover:border-sweety-primary/40 hover:bg-sweety-soft hover:text-sweety-primary disabled:cursor-not-allowed disabled:opacity-45"
          disabled={disabled || currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          type="button"
        >
          <ChevronLeft size={15} />
          <span>Previous</span>
        </button>

        {visiblePages.map((item) =>
          typeof item === "string" ? (
            <span
              aria-hidden="true"
              className="px-1.5 text-xs font-semibold text-sweety-subtle"
              key={item}
            >
              …
            </span>
          ) : (
            <button
              aria-current={item === currentPage ? "page" : undefined}
              aria-label={`Page ${item}`}
              className={`grid h-9 min-w-9 place-items-center rounded-xl px-2.5 text-xs font-bold transition ${
                item === currentPage
                  ? "bg-sweety-primary text-white shadow-sm shadow-[#0f5c45]/20 ring-2 ring-sweety-accent/40"
                  : "border border-sweety-border bg-white text-sweety-forest hover:border-sweety-primary/40 hover:bg-sweety-soft hover:text-sweety-primary"
              } disabled:cursor-not-allowed disabled:opacity-60`}
              disabled={disabled || item === currentPage}
              key={item}
              onClick={() => onPageChange(item)}
              type="button"
            >
              {item}
            </button>
          ),
        )}

        <button
          aria-label="Next page"
          className="inline-flex h-9 items-center gap-1 rounded-xl border border-sweety-border bg-white px-3 text-xs font-bold text-sweety-forest transition hover:border-sweety-primary/40 hover:bg-sweety-soft hover:text-sweety-primary disabled:cursor-not-allowed disabled:opacity-45"
          disabled={disabled || currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          type="button"
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </nav>
  );
}
