import { FirstIcon, LastIcon, NextIcon, PrevIcon } from "@/features/recruitment/ijp/components/icons";
import { getPageNumbers } from "@/features/payroll/utils/payrollUtils";

export default function PayrollPagination({
  page,
  totalPages,
  label,
  onChange,
}) {
  return (
    <nav className="payroll-pagination" aria-label={label}>
      <button
        type="button"
        aria-label="First page"
        className="payroll-pagination__icon"
        disabled={page === 1}
        onClick={() => onChange(1)}
      >
        <FirstIcon />
      </button>
      <button
        type="button"
        aria-label="Previous page"
        className="payroll-pagination__icon"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <PrevIcon />
      </button>
      {getPageNumbers(page, totalPages).map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="payroll-pagination__gap"
            aria-hidden="true"
          >
            …
          </span>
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
      <button
        type="button"
        aria-label="Next page"
        className="payroll-pagination__icon"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
      >
        <NextIcon />
      </button>
      <button
        type="button"
        aria-label="Last page"
        className="payroll-pagination__icon"
        disabled={page === totalPages}
        onClick={() => onChange(totalPages)}
      >
        <LastIcon />
      </button>
    </nav>
  );
}
