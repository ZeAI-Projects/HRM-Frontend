import DateInput from "@/components/common/DateInput";

export default function AnnouncementFilterPopover({
  filters,
  onChange,
  onClear,
  onApply,
  onClose,
}) {
  const invalidDateRange =
    filters.startDate && filters.endDate && filters.startDate > filters.endDate;

  return (
    <div
      className="announcement-filter"
      role="dialog"
      aria-labelledby="announcement-filter-title"
    >
      <div className="announcement-filter__header">
        <h2 id="announcement-filter-title">Filter</h2>
        <button
          className="announcement-filter__close"
          type="button"
          aria-label="Close filters"
          onClick={onClose}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div className="announcement-filter__fields">
        <label className="announcement-filter__field">
          <span>Start date</span>
          <DateInput
            type="date"
            aria-label="Announcement start date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(event) => onChange("startDate", event.target.value)}
            onDateSelect={(value) => onChange("startDate", value)}
            aria-invalid={Boolean(invalidDateRange)}
            aria-describedby={
              invalidDateRange ? "announcement-filter-error" : undefined
            }
          />
        </label>
        <label className="announcement-filter__field">
          <span>End date</span>
          <DateInput
            type="date"
            aria-label="Announcement end date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(event) => onChange("endDate", event.target.value)}
            onDateSelect={(value) => onChange("endDate", value)}
            aria-invalid={Boolean(invalidDateRange)}
            aria-describedby={
              invalidDateRange ? "announcement-filter-error" : undefined
            }
          />
        </label>
      </div>

      {invalidDateRange && (
        <p
          className="announcement-filter__error"
          id="announcement-filter-error"
          role="alert"
        >
          Start date must be on or before end date.
        </p>
      )}

      <div className="announcement-filter__actions">
        <button
          className="announcement-filter__clear"
          type="button"
          onClick={onClear}
        >
          Clear
        </button>
        <button
          className="announcement-filter__apply"
          type="button"
          disabled={Boolean(invalidDateRange)}
          onClick={onApply}
        >
          Apply
        </button>
      </div>
    </div>
  );
}
