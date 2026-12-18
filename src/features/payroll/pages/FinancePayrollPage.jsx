import { useEffect, useMemo, useRef, useState } from "react";
import { rowActivationProps } from "@/utils/rowActivation";
import { ArrowLeftIcon } from "@/assets/icons";
import { hasConfigurationAccess } from "@/features/authentication/utils/roleAccess";
import { useAppSelector } from "@/hooks/useAppSelector";
import CreatePayslipPage from "../components/CreatePayslipPage";
import PayrollFilterPopover from "../components/PayrollFilterPopover";
import PayrollPagination from "../components/PayrollPagination";
import PayrollSummaryCard from "../components/PayrollSummaryCard";
import SalarySlipDetailsPage from "../components/SalarySlipDetailsPage";
import TeamPayrollPanel from "../components/TeamPayrollPanel";
import {
  COMPANY_NAME,
  DEFAULT_FINANCIAL_YEAR,
  FINANCIAL_YEARS,
  MOCK_PAYROLL_SLIPS,
  MOCK_TEAM_PAYROLL,
} from "../services/mockPayrollData";
import {
  filterPayrollSlips,
  formatDisplayDate,
  formatRupees,
  paginatePayrollSlips,
  recordToSlipDetails,
  summarizeTeamPayroll,
} from "../utils/payrollUtils";
import "../styles/payroll.css";

const SLIPS_PER_PAGE = 10;
const EMPTY_FILTERS = { startMonth: "", endMonth: "", status: "" };

function sortPayrollSlips(slips, sort) {
  if (!sort.key) return slips;

  return [...slips].sort((left, right) => {
    const leftValue =
      sort.key === "month" || sort.key === "payDate"
        ? left.monthNumber
        : left.status;
    const rightValue =
      sort.key === "month" || sort.key === "payDate"
        ? right.monthNumber
        : right.status;
    const comparison =
      typeof leftValue === "number"
        ? leftValue - rightValue
        : leftValue.localeCompare(rightValue);

    return sort.direction === "asc" ? comparison : -comparison;
  });
}

export default function FinancePayrollPage({ onBack }) {
  const role = useAppSelector((state) => state.auth.session.user.role);
  // Team Payroll (review, edit, create payslips) is HR Manager only.
  const canManageTeamPayroll = hasConfigurationAccess(role);
  const [activeTab, setActiveTab] = useState("my");
  const [teamRecords, setTeamRecords] = useState(MOCK_TEAM_PAYROLL);
  // Which team screen is open: { id, mode: "view" | "edit" }, or creating a payslip.
  const [teamSlip, setTeamSlip] = useState(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [financialYear, setFinancialYear] = useState(DEFAULT_FINANCIAL_YEAR);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sort, setSort] = useState({ key: "", direction: "asc" });
  const filterContainerRef = useRef(null);

  const filteredSlips = useMemo(
    () => filterPayrollSlips(MOCK_PAYROLL_SLIPS, { searchTerm, ...filters }),
    [searchTerm, filters],
  );
  const sortedSlips = useMemo(
    () => sortPayrollSlips(filteredSlips, sort),
    [filteredSlips, sort],
  );
  const totalPages = Math.max(
    1,
    Math.ceil(sortedSlips.length / SLIPS_PER_PAGE),
  );
  const visibleSlips = useMemo(
    () => paginatePayrollSlips(sortedSlips, currentPage, SLIPS_PER_PAGE),
    [currentPage, sortedSlips],
  );
  const firstSlip =
    sortedSlips.length === 0 ? 0 : (currentPage - 1) * SLIPS_PER_PAGE + 1;
  const lastSlip = Math.min(currentPage * SLIPS_PER_PAGE, sortedSlips.length);

  useEffect(() => {
    if (!filterOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (!filterContainerRef.current?.contains(event.target)) {
        setFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filterOpen]);

  function sortBy(key) {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
    setCurrentPage(1);
  }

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

  const showTeam = canManageTeamPayroll && activeTab === "team";
  const teamSummary = useMemo(
    () => summarizeTeamPayroll(teamRecords),
    [teamRecords],
  );

  function changeTab(tab) {
    setActiveTab(tab);
    setNotice("");
    setFilterOpen(false);
  }

  function applySlipEdit(id, changes) {
    setTeamRecords((records) =>
      records.map((record) =>
        record.id === id
          ? {
              ...record,
              earnings: changes.earnings,
              deductions: changes.deductions,
              bankName: changes.bankName,
              payableDays: changes.daysPaid,
            }
          : record,
      ),
    );
    const record = teamRecords.find((item) => item.id === id);
    setNotice(`Salary slip updated for ${record?.employeeName ?? "employee"}.`);
    setTeamSlip(null);
  }

  function createPayslip(payslip) {
    const { employee } = payslip;
    setTeamRecords((records) => [
      {
        id: `payroll-${employee.employeeId.toLowerCase()}-${payslip.period
          .toLowerCase()
          .replace(" ", "-")}`,
        employeeId: employee.employeeId,
        employeeName: employee.employeeName,
        email: employee.email,
        domain: employee.domain,
        role: employee.role,
        joiningDate: employee.joiningDate,
        bankName: payslip.bankName,
        period: payslip.period,
        payDate: payslip.payDate,
        totalDays: payslip.totalDays,
        payableDays: payslip.payableDays,
        earnings: payslip.earnings,
        deductions: payslip.deductions,
        status: "Pending",
        attention: "None",
      },
      ...records,
    ]);
    setNotice(
      `Payslip for ${employee.employeeName} (${payslip.period}) was created.`,
    );
    setCreating(false);
  }

  if (creating && canManageTeamPayroll) {
    return (
      <CreatePayslipPage
        existingRecords={teamRecords}
        onBack={() => setCreating(false)}
        onCreate={createPayslip}
      />
    );
  }

  const openTeamRecord = teamSlip
    ? teamRecords.find((record) => record.id === teamSlip.id)
    : null;
  if (openTeamRecord && canManageTeamPayroll) {
    return (
      <SalarySlipDetailsPage
        // Remount when switching record or mode so the edit draft starts fresh.
        key={`${openTeamRecord.id}-${teamSlip.mode}`}
        mode={teamSlip.mode}
        slip={{
          month: openTeamRecord.period,
          payDate: formatDisplayDate(openTeamRecord.payDate),
        }}
        details={recordToSlipDetails(openTeamRecord, COMPANY_NAME)}
        onBack={() => setTeamSlip(null)}
        onApply={(changes) => applySlipEdit(openTeamRecord.id, changes)}
      />
    );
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
        </label>
      </header>

      {showTeam ? (
        <section
          className="payroll-summary-grid payroll-summary-grid--team"
          aria-label="Team payroll overview"
        >
          <PayrollSummaryCard
            icon="team"
            label="Employee Count"
            value={teamSummary.employeeCount}
            caption="Employees on payroll"
          />
          <PayrollSummaryCard
            icon="gross"
            label="Total Gross Pay"
            value={formatRupees(teamSummary.gross)}
            caption="Before deductions"
          />
          <PayrollSummaryCard
            icon="deductions"
            label="Total Deductions"
            value={formatRupees(teamSummary.deductions)}
            caption="Tax, loans and other"
          />
          <PayrollSummaryCard
            icon="net"
            label="Total Net Pay"
            value={formatRupees(teamSummary.net)}
            caption="Payable to employees"
          />
        </section>
      ) : (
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
      )}

      {canManageTeamPayroll && (
        <div className="payroll-tabs-row">
          <div className="payroll-tabs" role="tablist" aria-label="Payroll views">
            {[
              ["my", "My Payroll"],
              ["team", "Team Payroll"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                id={`payroll-tab-${key}`}
                aria-selected={activeTab === key}
                aria-controls="payroll-tabpanel"
                tabIndex={activeTab === key ? 0 : -1}
                className={activeTab === key ? "is-active" : undefined}
                onClick={() => changeTab(key)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                    changeTab(key === "my" ? "team" : "my");
                    event.preventDefault();
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {showTeam && (
            <button
              type="button"
              className="payroll-btn payroll-btn--primary payroll-tabs-row__create"
              onClick={() => {
                setNotice("");
                setCreating(true);
              }}
            >
              Create
            </button>
          )}
        </div>
      )}

      {notice && (
        <p className="payroll-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </p>
      )}

      <div
        id="payroll-tabpanel"
        role={canManageTeamPayroll ? "tabpanel" : undefined}
        aria-labelledby={canManageTeamPayroll ? `payroll-tab-${activeTab}` : undefined}
      >
      {showTeam ? (
        <TeamPayrollPanel
          records={teamRecords}
          onView={(record) => setTeamSlip({ id: record.id, mode: "view" })}
          onEdit={(record) => setTeamSlip({ id: record.id, mode: "edit" })}
        />
      ) : (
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
            <div className="payroll-list__filter" ref={filterContainerRef}>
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
                {[
                  ["month", "Month"],
                  ["payDate", "Pay Date"],
                  ["status", "Status"],
                ].map(([key, label]) => (
                  <th
                    scope="col"
                    key={key}
                    aria-sort={
                      sort.key === key
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      className="payroll-sort-button"
                      onClick={() => sortBy(key)}
                    >
                      {label}
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          d="m5 6 3-3 3 3"
                          opacity={
                            sort.key === key && sort.direction === "desc"
                              ? 0.3
                              : 1
                          }
                        />
                        <path
                          d="m5 10 3 3 3-3"
                          opacity={
                            sort.key === key && sort.direction === "asc"
                              ? 0.3
                              : 1
                          }
                        />
                      </svg>
                    </button>
                  </th>
                ))}
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleSlips.map((slip) => (
                <tr
                  key={slip.id}
                  {...(slip.status === "Paid"
                    ? rowActivationProps(
                        () => setSelectedSlip(slip),
                        `View ${slip.month} salary slip`,
                      )
                    : {})}
                >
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
            Showing {firstSlip} - {lastSlip} of {sortedSlips.length} slips
          </p>
          <PayrollPagination
            page={currentPage}
            totalPages={totalPages}
            label="Salary slips pages"
            onChange={setCurrentPage}
          />
        </footer>
      </section>
      )}
      </div>
    </div>
  );
}
