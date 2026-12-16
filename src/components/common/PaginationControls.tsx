import "./PaginationControls.css";
import { getPaginationItems } from "@/utils/pagination";

interface PaginationControlsProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

function PageArrow({
  double,
  direction,
}: {
  double?: boolean;
  direction: "left" | "right";
}) {
  const isLeft = direction === "left";
  const singlePath = isLeft ? "M9 4L4 9l5 5" : "M7 4l5 5-5 5";
  const doublePath = isLeft
    ? "M10 4L5 9l5 5M17 4l-5 5 5 5"
    : "M7 4l5 5-5 5M14 4l5 5-5 5";

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 18"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={double ? doublePath : singlePath}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PaginationControls({
  page,
  pageCount,
  onPageChange,
}: PaginationControlsProps) {
  const normalizedPageCount = Number.isFinite(pageCount)
    ? Math.max(0, Math.floor(pageCount))
    : 0;
  if (normalizedPageCount <= 1) return null;

  const requestedPage = Number.isFinite(page) ? Math.floor(page) : 1;
  const currentPage = Math.min(
    Math.max(1, requestedPage),
    normalizedPageCount,
  );

  return (
    <nav className="pagination-controls" aria-label="Pagination">
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={currentPage === 1}
        onClick={() => onPageChange(1)}
        aria-label="First page"
      >
        <PageArrow direction="left" double />
      </button>
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
      >
        <PageArrow direction="left" />
      </button>
      {getPaginationItems(currentPage, normalizedPageCount).map((item, index) =>
        item === "ellipsis" ? (
          <span
            className="pagination-controls__ellipsis"
            key={`ellipsis-${index}`}
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            type="button"
            className={`pagination-controls__number ${item === currentPage ? "is-active" : ""}`}
            key={item}
            onClick={() => onPageChange(item)}
            aria-label={`Page ${item}`}
            aria-current={item === currentPage ? "page" : undefined}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={currentPage === normalizedPageCount}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
      >
        <PageArrow direction="right" />
      </button>
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={currentPage === normalizedPageCount}
        onClick={() => onPageChange(normalizedPageCount)}
        aria-label="Last page"
      >
        <PageArrow direction="right" double />
      </button>
    </nav>
  );
}
