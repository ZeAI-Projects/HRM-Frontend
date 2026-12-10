import { CloseIcon } from "@/assets/icons";
import { PAYROLL_MONTHS } from "../services/mockPayrollData";

export default function PayrollFilterPopover({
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
      aria-label="Filter salary slips"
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
          <span>Start Month</span>
          <select
            value={filters.startMonth}
            onChange={(event) => onChange("startMonth", event.target.value)}
          >
            <option value="">Select</option>
            {PAYROLL_MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>End Month</span>
          <select
            value={filters.endMonth}
            onChange={(event) => onChange("endMonth", event.target.value)}
          >
            <option value="">Select</option>
            {PAYROLL_MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="payroll-filter__status">
        <span>Status</span>
        <select
          value={filters.status}
          onChange={(event) => onChange("status", event.target.value)}
        >
          <option value="">Select</option>
          <option value="Paid">Paid</option>
          <option value="Processing">Processing</option>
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
