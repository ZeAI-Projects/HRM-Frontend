import { FirstIcon, LastIcon, NextIcon, PrevIcon } from './icons';
import { getPaginationItems } from '@/utils/pagination';

export default function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  label,
  onChange,
  disabled,
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const go = (p) => !disabled && p >= 1 && p <= totalPages && p !== page && onChange(p);

  return (
    <div className="ijp-pagination">
      <span className="ijp-pagination__info">
        Showing {from} - {to} of {total} {label}
      </span>
      {totalPages > 1 && (
        <nav className="ijp-pagination__nav" aria-label="Pagination">
          <button
            type="button"
            className="ijp-icon-btn"
            onClick={() => go(1)}
            disabled={page === 1 || disabled}
            aria-label="First page"
          >
            <FirstIcon />
          </button>
          <button
            type="button"
            className="ijp-icon-btn"
            onClick={() => go(page - 1)}
            disabled={page === 1 || disabled}
            aria-label="Previous page"
          >
            <PrevIcon />
          </button>
          {getPaginationItems(page, totalPages).map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`e${index}`}
                className="ijp-page ijp-page--ellipsis"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`ijp-page${item === page ? " is-active" : ""}`}
                onClick={() => go(item)}
                aria-current={item === page ? "page" : undefined}
                disabled={disabled}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            className="ijp-icon-btn"
            onClick={() => go(page + 1)}
            disabled={page === totalPages || disabled}
            aria-label="Next page"
          >
            <NextIcon />
          </button>
          <button
            type="button"
            className="ijp-icon-btn"
            onClick={() => go(totalPages)}
            disabled={page === totalPages || disabled}
            aria-label="Last page"
          >
            <LastIcon />
          </button>
        </nav>
      )}
    </div>
  );
}
