import "./PaginationControls.css";

type PaginationItem = number | "ellipsis";

interface PaginationControlsProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

function getPaginationItems(page: number, pageCount: number): PaginationItem[] {
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }
  if (page <= 3) {
    return [1, 2, 3, "ellipsis", pageCount - 1, pageCount];
  }
  if (page >= pageCount - 2) {
    return [1, 2, "ellipsis", pageCount - 2, pageCount - 1, pageCount];
  }
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", pageCount];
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
  return (
    <nav className="pagination-controls" aria-label="Pagination">
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={page === 1}
        onClick={() => onPageChange(1)}
        aria-label="First page"
      >
        <PageArrow direction="left" double />
      </button>
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Previous page"
      >
        <PageArrow direction="left" />
      </button>
      {getPaginationItems(page, pageCount).map((item, index) =>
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
            className={`pagination-controls__number ${item === page ? "is-active" : ""}`}
            key={item}
            onClick={() => onPageChange(item)}
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={page === pageCount}
        onClick={() => onPageChange(page + 1)}
        aria-label="Next page"
      >
        <PageArrow direction="right" />
      </button>
      <button
        type="button"
        className="pagination-controls__arrow"
        disabled={page === pageCount}
        onClick={() => onPageChange(pageCount)}
        aria-label="Last page"
      >
        <PageArrow direction="right" double />
      </button>
    </nav>
  );
}
