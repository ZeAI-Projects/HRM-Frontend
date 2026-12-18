import { useEffect, useMemo, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { getDashboardRouteForRole } from "@/features/authentication/roles";
import {
  HR_APPRAISAL_EMPLOYEES,
  HR_APPRAISAL_PERIODS,
  HR_APPRAISAL_RECORDS,
  HR_APPRAISAL_STATUSES,
  HR_APPRAISERS,
  type HrAppraisalRecord,
  type HrAppraisalStatus,
} from "@/features/hrExecutive/performance/hrAppraisals.data";
import {
  AppraisalsGrid,
  GridFilterPopover,
} from "@/features/performance/pages/PerformancePage";
import { useAppSelector } from "@/hooks/useAppSelector";
import { rowActivationProps } from "@/utils/rowActivation";
import {
  compareTextValues,
  sortRows,
  type SortDirection,
} from "@/utils/sorting";
import "@/features/performance/pages/PerformancePage.css";
import "./hrPerformance.css";

type HrAppraisalSortKey =
  | "employeeId"
  | "employeeName"
  | "domain"
  | "period"
  | "appraiser"
  | "status";

interface HrAppraisalSort {
  key: HrAppraisalSortKey;
  direction: Exclude<SortDirection, null>;
}

function hrAppraisalStatusClass(status: HrAppraisalStatus): string {
  return `feedback-status feedback-status--${status.toLowerCase().replace(/\s+/g, "-")}`;
}

function HrAppraisalModal({
  mode,
  record,
  appraisers,
  defaultAppraiser,
  onClose,
  onSave,
}: {
  mode: "create" | "edit";
  record?: HrAppraisalRecord;
  appraisers: string[];
  defaultAppraiser: string;
  onClose: () => void;
  onSave: (record: HrAppraisalRecord) => void;
}) {
  const isCreate = mode === "create";
  const [employeeId, setEmployeeId] = useState(record?.employeeId ?? "");
  const [period, setPeriod] = useState<string>(
    record?.period ?? HR_APPRAISAL_PERIODS[0],
  );
  const [appraiser, setAppraiser] = useState(
    record?.appraiser ?? defaultAppraiser,
  );
  const [status, setStatus] = useState<HrAppraisalStatus>(
    record?.status ?? "Pending",
  );
  const [summary, setSummary] = useState(record?.summary ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const employee = HR_APPRAISAL_EMPLOYEES.find((e) => e.id === employeeId);

  function submit() {
    if (isCreate && !employee) {
      setError("Select an employee for this appraisal.");
      return;
    }
    if (!summary.trim()) {
      setError("Enter a review summary.");
      return;
    }
    if (isCreate && employee) {
      onSave({
        id: `APR-${Date.now()}`,
        employeeId: employee.id,
        employeeName: employee.name,
        domain: employee.domain,
        period,
        appraiser,
        status,
        summary: summary.trim(),
      });
    } else if (record) {
      onSave({ ...record, status, summary: summary.trim() });
    }
  }

  return (
    <div
      className="performance-modal-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="performance-feedback-modal hr-appraisal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hr-appraisal-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <h2 id="hr-appraisal-modal-title">
              {isCreate ? "Create Appraisal" : "Appraisal Details"}
            </h2>
            <p>
              {isCreate
                ? "Add a new employee appraisal record"
                : "Selected employee appraisal record"}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className="performance-feedback-modal__body">
          <div className="performance-summary-grid">
            <label>
              <span>Employee Name</span>
              {isCreate ? (
                <select
                  value={employeeId}
                  onChange={(e) => {
                    setEmployeeId(e.target.value);
                    setError(null);
                  }}
                >
                  <option value="">Select employee</option>
                  {HR_APPRAISAL_EMPLOYEES.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              ) : (
                <strong>{record?.employeeName}</strong>
              )}
            </label>
            <label>
              <span>Employee ID</span>
              <strong>{employee?.id ?? record?.employeeId ?? "—"}</strong>
            </label>
            <label>
              <span>Department</span>
              <strong>{employee?.domain ?? record?.domain ?? "—"}</strong>
            </label>
            <label>
              <span>Review Period</span>
              {isCreate ? (
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  {HR_APPRAISAL_PERIODS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              ) : (
                <strong>{record?.period}</strong>
              )}
            </label>
            <label>
              <span>Appraiser</span>
              {isCreate ? (
                <select
                  value={appraiser}
                  onChange={(e) => setAppraiser(e.target.value)}
                >
                  {appraisers.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              ) : (
                <strong>{record?.appraiser}</strong>
              )}
            </label>
            <label>
              <span>Appraisal Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as HrAppraisalStatus)}
              >
                {HR_APPRAISAL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="hr-appraisal-modal__wide">
              <span>Review Summary</span>
              <textarea
                rows={4}
                value={summary}
                placeholder="Enter a summary of the employee's review"
                onChange={(e) => {
                  setSummary(e.target.value);
                  setError(null);
                }}
              />
            </label>
          </div>
          {error && (
            <p className="hr-form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <footer className="hr-modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={submit}>
            {isCreate ? "Create" : "Save Changes"}
          </button>
        </footer>
      </section>
    </div>
  );
}

function HrAppraisalsGrid({
  tabs,
  records,
  setRecords,
}: {
  tabs?: ReactNode;
  records: HrAppraisalRecord[];
  setRecords: Dispatch<SetStateAction<HrAppraisalRecord[]>>;
}) {
  const user = useAppSelector((state) => state.auth.session.user);
  const backRoute = getDashboardRouteForRole(user.demoRole);
  const defaultFilters = {
    domain: "all",
    period: "all",
    appraiser: "all",
    status: "all",
  };
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [draftFilters, setDraftFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<HrAppraisalSort | null>(null);
  const [modal, setModal] = useState<
    { mode: "create" } | { mode: "edit"; record: HrAppraisalRecord } | null
  >(null);

  const domains = useMemo(
    () => Array.from(new Set(records.map((r) => r.domain))).sort(),
    [records],
  );
  const appraisers = useMemo(
    () =>
      Array.from(
        new Set<string>([
          ...HR_APPRAISERS,
          user.name,
          ...records.map((r) => r.appraiser),
        ]),
      ).sort(),
    [records, user.name],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter(
      (row) =>
        (!query ||
          `${row.employeeName} ${row.employeeId} ${row.domain}`
            .toLowerCase()
            .includes(query)) &&
        (appliedFilters.domain === "all" || row.domain === appliedFilters.domain) &&
        (appliedFilters.period === "all" || row.period === appliedFilters.period) &&
        (appliedFilters.appraiser === "all" ||
          row.appraiser === appliedFilters.appraiser) &&
        (appliedFilters.status === "all" || row.status === appliedFilters.status),
    );
  }, [appliedFilters, records, search]);

  const sorted = useMemo(
    () =>
      sortRows(
        filtered,
        sort?.direction ?? null,
        (row) => (sort ? row[sort.key] : null),
        compareTextValues,
      ),
    [filtered, sort],
  );

  const pageCount = Math.max(1, Math.ceil(sorted.length / 10));
  const currentPage = Math.min(page, pageCount);
  const rows = sorted.slice((currentPage - 1) * 10, currentPage * 10);
  const total = records.length;
  const pending = records.filter((r) => r.status === "Pending").length;
  const completed = records.filter((r) => r.status === "Completed").length;

  function toggleSort(key: HrAppraisalSortKey) {
    setPage(1);
    setSort((current) => {
      if (!current || current.key !== key) return { key, direction: "ascending" };
      if (current.direction === "ascending") return { key, direction: "descending" };
      return null;
    });
  }

  const renderSortHeader = (label: string, key: HrAppraisalSortKey) => (
    <SortableTableHeader
      label={label}
      direction={sort?.key === key ? sort.direction : null}
      onSort={() => toggleSort(key)}
    />
  );

  function saveRecord(record: HrAppraisalRecord) {
    setRecords((current) =>
      current.some((r) => r.id === record.id)
        ? current.map((r) => (r.id === record.id ? record : r))
        : [record, ...current],
    );
    setPage(1);
    setModal(null);
  }

  return (
    <div className="performance-page">
      <header className="performance-heading">
        <PageBackButton to={backRoute} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Appraisal Management</h1>
          <p>Employee Appraisals and Review Administration.</p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setModal({ mode: "create" })}
        >
          Create Appraisal
        </button>
      </header>

      <div className="hr-stat-grid hr-stat-grid--simple">
        <article className="hr-stat-card hr-stat-card--simple">
          <h2>Total Appraisals</h2>
          <strong>{total}</strong>
          <small>Organization records</small>
        </article>
        <article className="hr-stat-card hr-stat-card--simple">
          <h2>Pending Appraisals</h2>
          <strong>{pending}</strong>
          <small>Awaiting completion</small>
        </article>
        <article className="hr-stat-card hr-stat-card--simple">
          <h2>Completed Appraisals</h2>
          <strong>{completed}</strong>
          <small>Finalized reviews</small>
        </article>
      </div>

      <section className="performance-grid-card performance-grid-card--inset card">
        <div className="performance-grid-card__head">
          <div>
            {tabs}
            <h2>Employee Appraisal Records</h2>
            <p>10 requests per page · Historical appraisal records</p>
          </div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <path d="m13 13 4 4" />
              </svg>
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search employee, id, Domain"
                aria-label="Search appraisals"
              />
            </label>
            <GridFilterPopover
              label="Appraisals"
              open={filterOpen}
              onOpenChange={setFilterOpen}
              onBeforeOpen={() => setDraftFilters({ ...appliedFilters })}
              onClear={() => setDraftFilters({ ...defaultFilters })}
              onApply={() => {
                setAppliedFilters({ ...draftFilters });
                setPage(1);
              }}
            >
              <label>
                <span>Domain</span>
                <select
                  value={draftFilters.domain}
                  onChange={(e) =>
                    setDraftFilters({ ...draftFilters, domain: e.target.value })
                  }
                >
                  <option value="all">Select</option>
                  {domains.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Review Period</span>
                <select
                  value={draftFilters.period}
                  onChange={(e) =>
                    setDraftFilters({ ...draftFilters, period: e.target.value })
                  }
                >
                  <option value="all">Select</option>
                  {HR_APPRAISAL_PERIODS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Appraiser</span>
                <select
                  value={draftFilters.appraiser}
                  onChange={(e) =>
                    setDraftFilters({
                      ...draftFilters,
                      appraiser: e.target.value,
                    })
                  }
                >
                  <option value="all">Select</option>
                  {appraisers.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select
                  value={draftFilters.status}
                  onChange={(e) =>
                    setDraftFilters({ ...draftFilters, status: e.target.value })
                  }
                >
                  <option value="all">Select</option>
                  {HR_APPRAISAL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </GridFilterPopover>
          </div>
        </div>

        <div className="performance-table-wrap">
          <table className="performance-table hr-appraisal-table">
            <thead>
              <tr>
                {renderSortHeader("Employee ID", "employeeId")}
                {renderSortHeader("Employee Name", "employeeName")}
                {renderSortHeader("Domain", "domain")}
                {renderSortHeader("Review Period", "period")}
                {renderSortHeader("Appraiser", "appraiser")}
                {renderSortHeader("Status", "status")}
                <SortableTableHeader label="Action" sortable={false} />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="hr-appraisal-empty">
                    No appraisals match your search or filters.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr
                    key={row.id}
                    {...rowActivationProps(
                      () => setModal({ mode: "edit", record: row }),
                      `View appraisal details for ${row.employeeName}`,
                    )}
                  >
                    <td>{row.employeeId}</td>
                    <td>{row.employeeName}</td>
                    <td>{row.domain}</td>
                    <td>{row.period}</td>
                    <td>{row.appraiser}</td>
                    <td>
                      <span className={hrAppraisalStatusClass(row.status)}>
                        {row.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="hr-appraisal-kebab"
                        aria-label={`View appraisal details for ${row.employeeName}`}
                        onClick={() => setModal({ mode: "edit", record: row })}
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                          <circle cx="10" cy="4" r="1.6" />
                          <circle cx="10" cy="10" r="1.6" />
                          <circle cx="10" cy="16" r="1.6" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="performance-pagination">
          <span>
            Showing {sorted.length ? (currentPage - 1) * 10 + 1 : 0}-
            {Math.min(currentPage * 10, sorted.length)} of {sorted.length}{" "}
            appraisals
          </span>
          <PaginationControls
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </div>
      </section>

      {modal && (
        <HrAppraisalModal
          mode={modal.mode}
          record={modal.mode === "edit" ? modal.record : undefined}
          appraisers={appraisers}
          defaultAppraiser={user.name}
          onClose={() => setModal(null)}
          onSave={saveRecord}
        />
      )}
    </div>
  );
}

/**
 * HR Executive & HR Manager Appraisals screen.
 * Reuses TL/Employee's AppraisalsGrid (with PDF new-tab view) on My Appraisals
 * and adds Team Appraisals management on the second tab.
 */
export function HrAppraisalsPage() {
  const user = useAppSelector((state) => state.auth.session.user);
  const backRoute = getDashboardRouteForRole(user.demoRole);
  const [activeGrid, setActiveGrid] = useState<"my" | "team">("my");
  const [records, setRecords] =
    useState<HrAppraisalRecord[]>(HR_APPRAISAL_RECORDS);

  const tabs = (
    <nav className="performance-grid-tabs" aria-label="Appraisals grid view">
      <button
        type="button"
        className={activeGrid === "my" ? "is-active" : ""}
        aria-pressed={activeGrid === "my"}
        onClick={() => setActiveGrid("my")}
      >
        My Appraisals
      </button>
      <button
        type="button"
        className={activeGrid === "team" ? "is-active" : ""}
        aria-pressed={activeGrid === "team"}
        onClick={() => setActiveGrid("team")}
      >
        Team Appraisals
      </button>
    </nav>
  );

  return activeGrid === "my" ? (
    <AppraisalsGrid tabs={tabs} backTo={backRoute} />
  ) : (
    <HrAppraisalsGrid
      tabs={tabs}
      records={records}
      setRecords={setRecords}
    />
  );
}
