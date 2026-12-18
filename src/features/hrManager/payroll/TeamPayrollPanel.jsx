import { useEffect, useMemo, useRef, useState } from "react";
import PayrollPagination from "./PayrollPagination";
import TeamPayrollFilterPopover from "./TeamPayrollFilterPopover";
import { filterTeamPayroll, formatInr, recordTotals } from "@/features/payroll/utils/payrollUtils";

const RECORDS_PER_PAGE = 10;
const EMPTY_FILTERS = { status: "", attention: "", domain: "" };

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m15.5 5.5 3 3M5 19l.8-3.6L16.3 4.9a1.6 1.6 0 0 1 2.3 0l.5.5a1.6 1.6 0 0 1 0 2.3L8.6 18.2 5 19Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TeamPayrollPanel({ records, onView, onEdit }) {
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

      <div className="payroll-table-wrap">
        <table className="payroll-table payroll-table--team">
          <thead>
            <tr>
              <th scope="col">Employee</th>
              <th scope="col">Domain</th>
              <th scope="col">Payable Days</th>
              <th scope="col">Gross Pay</th>
              <th scope="col">Deductions</th>
              <th scope="col">Net Pay</th>
              <th scope="col">Review Status</th>
              <th scope="col">Attention</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((record) => {
              const totals = recordTotals(record);
              return (
                <tr key={record.id}>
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
                  <td>
                    <span className="payroll-row-actions">
                      <button
                        type="button"
                        aria-label={`View ${record.employeeName} salary slip`}
                        title="View salary slip"
                        onClick={() => onView(record)}
                      >
                        <EyeIcon />
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${record.employeeName} salary slip`}
                        title="Edit salary slip"
                        onClick={() => onEdit(record)}
                      >
                        <PencilIcon />
                      </button>
                    </span>
                  </td>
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
