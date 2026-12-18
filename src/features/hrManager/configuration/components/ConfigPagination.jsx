import { FirstIcon, LastIcon, NextIcon, PrevIcon } from "@/features/recruitment/ijp/components/icons";

function pageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items = [];
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) items.push("gap");
    items.push(page);
  });
  return items;
}

export default function ConfigPagination({ page, totalPages, label, onChange }) {
  return (
    <nav className="config-pagination" aria-label={label}>
      {totalPages > 7 && (
        <button type="button" aria-label="First page" disabled={page === 1} onClick={() => onChange(1)}>
          <FirstIcon />
        </button>
      )}
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}>
        <PrevIcon />
      </button>
      {pageItems(page, totalPages).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} aria-hidden="true">…</span>
        ) : (
          <button
            type="button"
            key={item}
            aria-label={`Page ${item}`}
            aria-current={page === item ? "page" : undefined}
            className={page === item ? "is-current" : undefined}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ),
      )}
      <button type="button" aria-label="Next page" disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        <NextIcon />
      </button>
      {totalPages > 7 && (
        <button type="button" aria-label="Last page" disabled={page === totalPages} onClick={() => onChange(totalPages)}>
          <LastIcon />
        </button>
      )}
    </nav>
  );
}
