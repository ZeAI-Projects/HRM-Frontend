import { useEffect, useMemo, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { ClockIcon } from "@/assets/icons";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { getDashboardRouteForRole } from "@/features/authentication/roles";
import {
  HR_APPRAISAL_EMPLOYEES,
  HR_APPRAISAL_TYPES,
  HR_APPRAISAL_RECORDS,
  HR_APPRAISAL_STATUSES,
  HR_APPRAISERS,
  type HrAppraisalDocument,
  type HrAppraisalRecord,
  type HrAppraisalStatus,
  type HrAppraisalType,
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
import "@/features/teamLead/styles/teamPerformance.css";
import "./hrPerformance.css";

type HrAppraisalSortKey =
  | "employeeId"
  | "employeeName"
  | "domain"
  | "appraisalType"
  | "appraisal"
  | "appraiser"
  | "status";

interface HrAppraisalSort {
  key: HrAppraisalSortKey;
  direction: Exclude<SortDirection, null>;
}

function hrAppraisalStatusClass(status: HrAppraisalStatus): string {
  return `feedback-status feedback-status--${status.toLowerCase().replace(/\s+/g, "-")}`;
}

const DOCUMENT_EXTENSIONS = ["pdf", "doc", "docx", "png", "jpg", "jpeg"];
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;

const formatFileSize = (size: number) =>
  size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(size / 1024))} KB`;

function downloadDocument(doc: HrAppraisalDocument) {
  const url = URL.createObjectURL(doc.file);
  const link = document.createElement("a");
  link.href = url;
  link.download = doc.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function AppraisalDocuments({
  documents,
  onChange,
}: {
  documents: HrAppraisalDocument[];
  onChange: (documents: HrAppraisalDocument[]) => void;
}) {
  const [error, setError] = useState<string | null>(null);

  function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const accepted: HrAppraisalDocument[] = [];
    let problem: string | null = null;
    for (const file of Array.from(files)) {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (!DOCUMENT_EXTENSIONS.includes(extension)) {
        problem = `${file.name}: choose a PDF, Word, PNG or JPG file.`;
      } else if (file.size > MAX_DOCUMENT_SIZE) {
        problem = `${file.name}: file size must be 10 MB or less.`;
      } else {
        accepted.push({ name: file.name, size: file.size, file });
      }
    }
    setError(problem);
    const names = new Set(accepted.map((doc) => doc.name));
    // A file uploaded again replaces the earlier copy.
    onChange([...documents.filter((doc) => !names.has(doc.name)), ...accepted]);
  }

  return (
    <section className="hr-appraisal-docs" aria-labelledby="hr-appraisal-docs-title">
      <h3 id="hr-appraisal-docs-title">Documents</h3>
      <label
        className="hr-appraisal-docs__drop"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          addFiles(event.dataTransfer.files);
        }}
      >
        <input
          type="file"
          multiple
          accept={DOCUMENT_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <strong>Upload document</strong>
        <span>Drag and drop or browse · PDF, Word, PNG, JPG · up to 10 MB</span>
      </label>
      {error && (
        <p className="hr-form-error" role="alert">
          {error}
        </p>
      )}
      {documents.length > 0 && (
        <ul>
          {documents.map((doc) => (
            <li key={doc.name}>
              <span title={doc.name}>{doc.name}</span>
              <small>{formatFileSize(doc.size)}</small>
              <button type="button" onClick={() => downloadDocument(doc)}>
                Download
              </button>
              <button
                type="button"
                className="is-danger"
                aria-label={`Remove ${doc.name}`}
                onClick={() => onChange(documents.filter((item) => item !== doc))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const HR_MANAGER_APPRAISAL_TARGET = {
  id: "ZeAI004",
  name: "Gray Williams",
  domain: "Human Resources",
} as const;

function HrAppraisalModal({
  mode,
  record,
  appraisers,
  defaultAppraiser,
  employeeOptions,
  readOnly = false,
  onClose,
  onSave,
}: {
  mode: "create" | "edit";
  record?: HrAppraisalRecord;
  appraisers: string[];
  defaultAppraiser: string;
  employeeOptions: ReadonlyArray<{ id: string; name: string; domain: string }>;
  readOnly?: boolean;
  onClose: () => void;
  onSave: (record: HrAppraisalRecord) => void;
}) {
  const isCreate = mode === "create";
  const [employeeId, setEmployeeId] = useState(
    record?.employeeId ??
      (employeeOptions.length === 1 ? employeeOptions[0].id : ""),
  );
  const [appraisalType, setAppraisalType] = useState<HrAppraisalType>(
    record?.appraisalType ?? HR_APPRAISAL_TYPES[0],
  );
  const [appraisal, setAppraisal] = useState(record?.appraisal ?? "");
  const [documents, setDocuments] = useState(record?.documents ?? []);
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

  const employee = employeeOptions.find((e) => e.id === employeeId);

  function submit() {
    if (isCreate && !employee) {
      setError("Select an employee for this appraisal.");
      return;
    }
    if (!appraisal.trim()) {
      setError("Enter the appraisal (percentage or new role).");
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
        appraisalType,
        appraisal: appraisal.trim(),
        appraiser,
        status,
        summary: summary.trim(),
        documents,
      });
    } else if (record) {
      onSave({ ...record, status, summary: summary.trim(), documents });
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
                  {employeeOptions.length > 1 && (
                    <option value="">Select employee</option>
                  )}
                  {employeeOptions.map((e) => (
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
              <span>Appraisal Type</span>
              {isCreate ? (
                <select
                  value={appraisalType}
                  onChange={(e) =>
                    setAppraisalType(e.target.value as HrAppraisalType)
                  }
                >
                  {HR_APPRAISAL_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              ) : (
                <strong>{record?.appraisalType}</strong>
              )}
            </label>
            <label>
              <span>Appraisal</span>
              {isCreate ? (
                <input
                  value={appraisal}
                  placeholder="e.g. 8% or Manager"
                  onChange={(e) => {
                    setAppraisal(e.target.value);
                    setError(null);
                  }}
                />
              ) : (
                <strong>{record?.appraisal}</strong>
              )}
            </label>
            <label>
              <span>Appraised By</span>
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
              {readOnly ? (
                <strong>{status}</strong>
              ) : (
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
              )}
            </label>
            <label className="hr-appraisal-modal__wide">
              <span>Review Summary</span>
              {readOnly ? (
                <strong>{summary || "—"}</strong>
              ) : (
                <textarea
                  rows={4}
                  value={summary}
                  placeholder="Enter a summary of the employee's review"
                  onChange={(e) => {
                    setSummary(e.target.value);
                    setError(null);
                  }}
                />
              )}
            </label>
          </div>
          <AppraisalDocuments documents={documents} onChange={setDocuments} />
          {error && (
            <p className="hr-form-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <footer className="hr-modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            {readOnly ? "Close" : "Cancel"}
          </button>
          {!readOnly && (
            <button type="button" className="btn-primary" onClick={submit}>
              {isCreate ? "Create" : "Save Changes"}
            </button>
          )}
        </footer>
      </section>
    </div>
  );
}

function HrAppraisalsGrid({
  tabs,
  records,
  setRecords,
  adminOnlyHrManager = false,
}: {
  tabs?: ReactNode;
  records: HrAppraisalRecord[];
  setRecords: Dispatch<SetStateAction<HrAppraisalRecord[]>>;
  adminOnlyHrManager?: boolean;
}) {
  const user = useAppSelector((state) => state.auth.session.user);
  const backRoute = getDashboardRouteForRole(user.demoRole);
  const defaultFilters = {
    domain: "all",
    appraisalType: "all",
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
          `${row.employeeName} ${row.employeeId} ${row.domain} ${row.appraisalType}`
            .toLowerCase()
            .includes(query)) &&
        (appliedFilters.domain === "all" || row.domain === appliedFilters.domain) &&
        (appliedFilters.appraisalType === "all" ||
          row.appraisalType === appliedFilters.appraisalType) &&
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
    <div className="performance-page tl-perf">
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

      {tabs}

      <section className="tl-perf-kpis" aria-label="Appraisal summary">
        {[
          ["Total Appraisals", total, "Organization records", "purple"],
          ["Pending Appraisals", pending, "Awaiting completion", "amber"],
          ["Completed Appraisals", completed, "Finalized reviews", "green"],
        ].map(([title, value, note, tone]) => (
          <article className="card" key={title}>
            <span className={`tl-perf-kpis__icon is-${tone}`} aria-hidden="true">
              <ClockIcon />
            </span>
            <h2>{title}</h2>
            <div>
              <strong>{value}</strong>
              <p>{note}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="performance-grid-card card">
        <div className="performance-grid-card__head">
          <div>
            <h2>Team Appraisal Records</h2>
            <p>10 requests per page · Historical appraisal records</p>
          </div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search employee, id, domain"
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
                <span>Appraisal Type</span>
                <select
                  value={draftFilters.appraisalType}
                  onChange={(e) =>
                    setDraftFilters({
                      ...draftFilters,
                      appraisalType: e.target.value,
                    })
                  }
                >
                  <option value="all">Select</option>
                  {HR_APPRAISAL_TYPES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Appraised By</span>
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
                {renderSortHeader("Employee", "employeeName")}
                {renderSortHeader("Domain", "domain")}
                {renderSortHeader("Appraisal Type", "appraisalType")}
                {renderSortHeader("Appraisal", "appraisal")}
                {renderSortHeader("Appraised By", "appraiser")}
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
                    <td>
                      <strong className="performance-employee-name">
                        {row.employeeName}
                      </strong>
                      <small className="performance-employee-id">
                        {row.employeeId}
                      </small>
                    </td>
                    <td>{row.domain}</td>
                    <td>{row.appraisalType}</td>
                    <td>{row.appraisal}</td>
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
          employeeOptions={
            adminOnlyHrManager ? [HR_MANAGER_APPRAISAL_TARGET] : HR_APPRAISAL_EMPLOYEES
          }
          readOnly={
            adminOnlyHrManager &&
            modal.mode === "edit" &&
            modal.record.employeeId !== HR_MANAGER_APPRAISAL_TARGET.id
          }
          onClose={() => setModal(null)}
          onSave={saveRecord}
        />
      )}
    </div>
  );
}

/**
 * HR Executive, HR Manager, and Super Admin Appraisals screen.
 * HR Executive sees My Appraisals; HR Manager gets My + Team Appraisals;
 * Super Admin gets Team Appraisals and can create appraisals for HR Manager alone.
 */
export function HrAppraisalsPage() {
  const user = useAppSelector((state) => state.auth.session.user);
  const backRoute = getDashboardRouteForRole(user.demoRole);
  const isAdmin = user.demoRole === "super-admin";
  const [activeGrid, setActiveGrid] = useState<"my" | "team">("my");
  const [records, setRecords] =
    useState<HrAppraisalRecord[]>(HR_APPRAISAL_RECORDS);

  const tabs = (
    <div className="tl-perf-tabs" role="tablist" aria-label="Appraisals view">
      {(["my", "team"] as const).map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={activeGrid === tab}
          onClick={() => setActiveGrid(tab)}
        >
          {tab === "my" ? "My Appraisals" : "Team Appraisals"}
        </button>
      ))}
    </div>
  );

  if (isAdmin) {
    return (
      <HrAppraisalsGrid
        records={records}
        setRecords={setRecords}
        adminOnlyHrManager
      />
    );
  }

  if (user.demoRole !== "hr-manager") {
    return <AppraisalsGrid backTo={backRoute} />;
  }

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
