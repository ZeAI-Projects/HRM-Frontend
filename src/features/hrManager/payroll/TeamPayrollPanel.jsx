import { useEffect, useMemo, useRef, useState } from "react";
import PayrollPagination from "./PayrollPagination";
import TeamPayrollFilterPopover from "./TeamPayrollFilterPopover";
import { filterTeamPayroll, formatInr, recordTotals } from "@/features/payroll/utils/payrollUtils";
import { rowActivationProps } from "@/utils/rowActivation";

const RECORDS_PER_PAGE = 10;
const EMPTY_FILTERS = { status: "", attention: "", domain: "" };

export default function TeamPayrollPanel({
  records,
  readOnly = false,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAllVisible,
  onClearSelection,
  onPaySelected,
  onView,
  onApprove,
  onDelete,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const filterRef = useRef(null);

  const filtered = useMemo(
    () => filterTeamPayroll(records, { searchTerm, ...filters }),
    [records, searchTerm, filters],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / RECORDS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * RECORDS_PER_PAGE,
    currentPage * RECORDS_PER_PAGE,
  );
  const first = filtered.length === 0 ? 0 : (currentPage - 1) * RECORDS_PER_PAGE + 1;
  const last = Math.min(currentPage * RECORDS_PER_PAGE, filtered.length);

  const visiblePendingIds = visible
    .filter((record) => record.status === "Pending")
    .map((record) => record.id);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisiblePendingSelected =
    visiblePendingIds.length > 0 &&
    visiblePendingIds.every((id) => selectedIdSet.has(id));
  const someVisiblePendingSelected = visiblePendingIds.some((id) =>
    selectedIdSet.has(id),
  );

  useEffect(() => {
    if (!filterOpen) return undefined;
    function closeOnOutsideClick(event) {
      if (!filterRef.current?.contains(event.target)) setFilterOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filterOpen]);

  function toggleFilter() {
    if (!filterOpen) setDraftFilters(filters);
    setFilterOpen((open) => !open);
  }

  function clearFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  function applyFilters() {
    setFilters(draftFilters);
    setPage(1);
    setFilterOpen(false);
  }

  return (
    <section className="payroll-list" aria-labelledby="team-payroll-title">
      <header className="payroll-list__header">
        <div>
          <h2 id="team-payroll-title">Payroll Review Records</h2>
          <p>Review employee payroll records, salary details and payroll status.</p>
        </div>
        <div className="payroll-list__tools">
          <label className="payroll-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.2 4.2" />
            </svg>
            <input
              type="search"
              aria-label="Search payroll records"
              placeholder="Search by employee name, ID or domain"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <div className="payroll-list__filter" ref={filterRef}>
            <button
              type="button"
              className="payroll-filter-button"
              aria-label="Filter payroll records"
              aria-expanded={filterOpen}
              aria-haspopup="dialog"
              onClick={toggleFilter}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M7 12h10M10 17h4" />
              </svg>
            </button>
            {filterOpen && (
              <TeamPayrollFilterPopover
                filters={draftFilters}
                onChange={(key, value) =>
                  setDraftFilters((current) => ({ ...current, [key]: value }))
                }
                onApply={applyFilters}
                onClear={clearFilters}
                onClose={() => setFilterOpen(false)}
              />
            )}
          </div>
        </div>
      </header>

      {!readOnly && selectedIds.length > 0 && (
        <div className="payroll-bulk-bar" role="region" aria-label="Selected payroll records">
          <div className="payroll-bulk-bar__info">
            <strong>{selectedIds.length} selected</strong>
            <button
              type="button"
              className="payroll-bulk-bar__clear"
              onClick={onClearSelection}
            >
              Clear selection
            </button>
          </div>
          <button
            type="button"
            className="payroll-btn payroll-btn--primary payroll-bulk-bar__pay"
            onClick={onPaySelected}
          >
            Pay
          </button>
        </div>
      )}

      <div className="payroll-table-wrap">
        <table className="payroll-table payroll-table--team">
          <thead>
            <tr>
              {!readOnly && (
                <th scope="col" className="payroll-col-check">
                  <input
                    type="checkbox"
                    className="payroll-checkbox"
                    checked={allVisiblePendingSelected}
                    disabled={visiblePendingIds.length === 0}
                    ref={(el) => {
                      if (el) {
                        el.indeterminate =
                          someVisiblePendingSelected && !allVisiblePendingSelected;
                      }
                    }}
                    onChange={() =>
                      onToggleSelectAllVisible?.(visiblePendingIds, allVisiblePendingSelected)
                    }
                    aria-label="Select all pending payroll records"
                  />
                </th>
              )}
              <th scope="col">Employee</th>
              <th scope="col">Domain</th>
              <th scope="col">Payable Days</th>
              <th scope="col">Gross Pay</th>
              <th scope="col">Deductions</th>
              <th scope="col">Net Pay</th>
              <th scope="col">Review Status</th>
              <th scope="col">Attention</th>
              {!readOnly && <th scope="col">Action</th>}
            </tr>
          </thead>
          <tbody>
            {visible.map((record) => {
              const totals = recordTotals(record);
              const isPending = record.status === "Pending";
              const isSelected = selectedIdSet.has(record.id);
              const rowActivation = rowActivationProps(
                () => onView(record),
                `View salary slip for ${record.employeeName}`,
              );
              return (
                <tr
                  key={record.id}
                  {...rowActivation}
                  className={[
                    rowActivation.className,
                    !readOnly && isSelected ? "is-selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {!readOnly && (
                    <td
                      className="payroll-col-check"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        className="payroll-checkbox"
                        checked={isSelected}
                        disabled={!isPending}
                        onChange={() => onToggleSelect?.(record.id)}
                        aria-label={`Select ${record.employeeName} for payment`}
                      />
                    </td>
                  )}
                  <th scope="row">
                    <span className="payroll-employee">
                      <strong>{record.employeeName}</strong>
                      <small>{record.employeeId}</small>
                    </span>
                  </th>
                  <td>{record.domain}</td>
                  <td>{record.payableDays}</td>
                  <td>{formatInr(totals.gross)}</td>
                  <td>{formatInr(totals.deductions)}</td>
                  <td>{formatInr(totals.net)}</td>
                  <td>
                    <span
                      className={`payroll-status payroll-status--${record.status.toLowerCase()}`}
                    >
                      <span className="payroll-status__dot" aria-hidden="true" />
                      {record.status}
                    </span>
                  </td>
                  <td>{record.attention}</td>
                  {!readOnly && (
                    <td onClick={(event) => event.stopPropagation()}>
                      <span className="payroll-row-actions">
                        <button
                          type="button"
                          className="payroll-action-btn payroll-action-btn--approve"
                          disabled={!isPending}
                          aria-label={`Approve ${record.employeeName} salary slip`}
                          title={
                            isPending ? "Approve salary slip" : "Only pending slips can be approved"
                          }
                          onClick={() => onApprove?.(record)}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="payroll-action-btn payroll-action-btn--delete"
                          disabled={!isPending}
                          aria-label={`Delete ${record.employeeName} salary slip`}
                          title={
                            isPending ? "Delete salary slip" : "Only pending slips can be deleted"
                          }
                          onClick={() => onDelete?.(record)}
                        >
                          Delete
                        </button>
                      </span>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {visible.length === 0 && (
          <p className="payroll-table__empty">
            No payroll records match your search or filters.
          </p>
        )}
      </div>

      <footer className="payroll-list__footer">
        <p>
          Showing {first}-{last} of {filtered.length} employees
        </p>
        <PayrollPagination
          page={currentPage}
          totalPages={totalPages}
          label="Payroll records pages"
          onChange={setPage}
        />
      </footer>
    </section>
  );
}
