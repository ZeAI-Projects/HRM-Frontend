import { useMemo, useState } from "react";
import { ArrowLeftIcon } from "@/assets/icons";
import PayrollFilterPopover from "../components/PayrollFilterPopover";
import PayrollSummaryCard from "../components/PayrollSummaryCard";
import SalarySlipDetailsPage from "../components/SalarySlipDetailsPage";
import {
  DEFAULT_FINANCIAL_YEAR,
  FINANCIAL_YEARS,
  MOCK_PAYROLL_SLIPS,
} from "../services/mockPayrollData";
import {
  filterPayrollSlips,
  paginatePayrollSlips,
} from "../utils/payrollUtils";
import "../styles/payroll.css";

const SLIPS_PER_PAGE = 10;
const EMPTY_FILTERS = { startMonth: "", endMonth: "", status: "" };

export default function FinancePayrollPage({ onBack }) {
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [financialYear, setFinancialYear] = useState(DEFAULT_FINANCIAL_YEAR);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredSlips = useMemo(
    () => filterPayrollSlips(MOCK_PAYROLL_SLIPS, { searchTerm, ...filters }),
    [searchTerm, filters],
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredSlips.length / SLIPS_PER_PAGE),
  );
  const visibleSlips = useMemo(
    () => paginatePayrollSlips(filteredSlips, currentPage, SLIPS_PER_PAGE),
    [currentPage, filteredSlips],
  );
  const firstSlip =
    filteredSlips.length === 0 ? 0 : (currentPage - 1) * SLIPS_PER_PAGE + 1;
  const lastSlip = Math.min(currentPage * SLIPS_PER_PAGE, filteredSlips.length);

  function toggleFilter() {
    if (!filterOpen) setDraftFilters(filters);
    setFilterOpen((open) => !open);
  }

  function updateDraftFilter(key, value) {
    setDraftFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setCurrentPage(1);
  }

  function applyFilters() {
    setFilters(draftFilters);
    setCurrentPage(1);
    setFilterOpen(false);
  }

  if (selectedSlip) {
    return (
      <SalarySlipDetailsPage
        slip={selectedSlip}
        onBack={() => setSelectedSlip(null)}
      />
    );
  }

  return (
    <div className="payroll-page">
      <header className="payroll-page__header">
        <button
          type="button"
          className="payroll-page__back"
          onClick={onBack || (() => window.history.back())}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>Finance &amp; Payroll</h1>
          <p>View your salary statements and monthly pay details.</p>
        </div>
        <label className="payroll-page__year">
          <span className="sr-only">Financial year</span>
          <select
            value={financialYear}
            onChange={(event) => setFinancialYear(event.target.value)}
          >
            {FINANCIAL_YEARS.map((year) => (
              <option key={year} value={year}>
                Financial year {year}
              </option>
            ))}
          </select>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </label>
      </header>

      <section className="payroll-summary-grid" aria-label="Payroll overview">
        <PayrollSummaryCard
          icon="slips"
          label="Available Salary Slips"
          value="10"
          caption="For this financial year"
        />
        <PayrollSummaryCard
          icon="latest"
          label="Latest Available Slip"
          value="October 2026"
        />
        <PayrollSummaryCard
          icon="next"
          label="Next Payrun"
          value="30 Nov 2026"
        />
      </section>

      <section className="payroll-list" aria-labelledby="payroll-list-title">
        <header className="payroll-list__header">
          <div>
            <h2 id="payroll-list-title">Salary Slips</h2>
            <p>
              10 slips per page - View and download your payslip for each month
            </p>
          </div>
          <div className="payroll-list__tools">
            <label className="payroll-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.2 4.2" />
              </svg>
              <input
                type="search"
                aria-label="Search by month"
                placeholder="Search by Month"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </label>
            <div className="payroll-list__filter">
              <button
                type="button"
                className="payroll-filter-button"
                aria-label="Filter salary slips"
                aria-expanded={filterOpen}
                aria-haspopup="dialog"
                onClick={toggleFilter}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M7 12h10M10 17h4" />
                </svg>
              </button>
              {filterOpen && (
                <PayrollFilterPopover
                  filters={draftFilters}
                  onChange={updateDraftFilter}
                  onApply={applyFilters}
                  onClear={clearFilters}
                  onClose={() => setFilterOpen(false)}
                />
              )}
            </div>
          </div>
        </header>

        <div className="payroll-table-wrap">
          <table className="payroll-table">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Pay Date</th>
                <th scope="col">Status</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleSlips.map((slip) => (
                <tr key={slip.id}>
                  <th scope="row">{slip.month}</th>
                  <td>{slip.payDate}</td>
                  <td>
                    <span
                      className={`payroll-status payroll-status--${slip.status.toLowerCase()}`}
                    >
                      <span className="payroll-status__dot" aria-hidden="true" />
                      {slip.status}
                    </span>
                  </td>
                  <td>
                    {slip.status === "Paid" ? (
                      <button
                        type="button"
                        className="payroll-view-slip"
                        onClick={() => setSelectedSlip(slip)}
                      >
                        View slip
                      </button>
                    ) : (
                      <span className="payroll-unavailable">Not available</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleSlips.length === 0 && (
            <p className="payroll-table__empty">
              No salary slips match your search or filters.
            </p>
          )}
        </div>

        <footer className="payroll-list__footer">
          <p>
            Showing {firstSlip} - {lastSlip} of {filteredSlips.length} slips
          </p>
          <nav className="payroll-pagination" aria-label="Salary slips pages">
            <button
              type="button"
              aria-label="First page"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
            >
              «
            </button>
            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (page) => (
                <button
                  type="button"
                  key={page}
                  aria-current={currentPage === page ? "page" : undefined}
                  className={currentPage === page ? "is-current" : undefined}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ),
            )}
            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              ›
            </button>
            <button
              type="button"
              aria-label="Last page"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
            >
              »
            </button>
          </nav>
        </footer>
      </section>
    </div>
  );
}
