import { CloseIcon } from "@/assets/icons";
import {
  ATTENTION_LEVELS,
  PAYROLL_DOMAINS,
  REVIEW_STATUSES,
} from "@/features/payroll/services/mockPayrollData";

export default function TeamPayrollFilterPopover({
  filters,
  onChange,
  onApply,
  onClear,
  onClose,
}) {
  return (
    <section
      className="payroll-filter"
      role="dialog"
      aria-label="Filter payroll records"
    >
      <header className="payroll-filter__header">
        <h2>Filter</h2>
        <button
          type="button"
          className="payroll-filter__close"
          aria-label="Close filters"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      </header>

      <div className="payroll-filter__range">
        <label>
          <span>Review Status</span>
          <select
            value={filters.status}
            onChange={(event) => onChange("status", event.target.value)}
          >
            <option value="">All</option>
            {REVIEW_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Attention</span>
          <select
            value={filters.attention}
            onChange={(event) => onChange("attention", event.target.value)}
          >
            <option value="">All</option>
            {ATTENTION_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="payroll-filter__status">
        <span>Domain</span>
        <select
          value={filters.domain}
          onChange={(event) => onChange("domain", event.target.value)}
        >
          <option value="">All</option>
          {PAYROLL_DOMAINS.map((domain) => (
            <option key={domain} value={domain}>
              {domain}
            </option>
          ))}
        </select>
      </label>

      <footer className="payroll-filter__actions">
        <button
          type="button"
          className="payroll-filter__clear"
          onClick={onClear}
        >
          Clear
        </button>
        <button
          type="button"
          className="payroll-filter__apply"
          onClick={onApply}
        >
          Apply
        </button>
      </footer>
    </section>
  );
}
