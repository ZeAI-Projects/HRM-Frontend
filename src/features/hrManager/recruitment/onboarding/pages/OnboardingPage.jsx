import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckIcon } from "@/assets/icons";
import DateInput from "@/components/common/DateInput";
import { onboardingProfilePath } from "@/constants/routes";
import { rowActivationProps } from "@/utils/rowActivation";
import {
  ArrowLeftIcon,
  CloseIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
  SortIcon,
  UploadIcon,
} from "@/features/recruitment/ijp/components/icons";
import ConfirmModal from "@/features/hrManager/recruitment/ijp/ConfirmModal";
import Modal from "@/features/recruitment/ijp/components/Modal";
import Pagination from "@/features/recruitment/ijp/components/Pagination";
import {
  ONBOARDING_STATUSES_FILTER,
  PROBATION_STATUSES_FILTER,
} from "../services/mockOnboardingData";
import {
  getOnboardingRecords,
  setOnboardingRecords,
} from "../services/onboardingRecordsStore";
import "@/features/recruitment/ijp/styles/ijp.css";
import "@/features/hrExecutive/recruitment/hr.css";
import "@/features/hrManager/recruitment/ijp/manage.css";
import "../styles/onboarding.css";

/** Arrow entering a tray, as on the Holidays export button. */
const ExportIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v11M7 10l5 5 5-5" />
    <path d="M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4" />
  </svg>
);

const PAGE_SIZE = 10;
const EMPTY_FILTERS = { status: "", startDate: "", endDate: "" };

/** Next free ZeAI#### id (same format as every other screen). */
function nextEmployeeId(records, offset = 0) {
  const highest = records.reduce((max, record) => {
    const match = /^ZeAI(\d+)$/i.exec(record.employeeId ?? "");
    return match ? Math.max(max, Number(match[1])) : max;
  }, 1000);
  return `ZeAI${highest + 1 + offset}`;
}
const INITIAL_ONBOARDING_FORM = {
  employeeId: "",
  employeeName: "",
  role: "",
  joiningDate: "",
};

const INITIAL_PROBATION_FORM = {
  employeeId: "",
  employeeName: "",
  role: "",
};

const ONBOARDING_COLUMNS = [
  { key: "employeeId", label: "Employee ID" },
  { key: "employeeName", label: "Employee Name" },
  { key: "role", label: "Role" },
  { key: "joiningDate", label: "Joining Date" },
];

const PROBATION_COLUMNS = [
  { key: "employeeId", label: "Employee ID" },
  { key: "employeeName", label: "Employee Name" },
  { key: "role", label: "Domain / Role" },
  { key: "pace20Score", label: "PACE-20 Score (6 Months)" },
];

function parseCsvRow(line) {
  const values = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && line[index + 1] === '"' && quoted) {
      value += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      values.push(value.trim());
      value = "";
    } else {
      value += character;
    }
  }

  values.push(value.trim());
  return values;
}

function parseUploadedCsv(text, isProbation, existingRecords = []) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) {
    throw new Error("The CSV must include a header row and at least one employee.");
  }

  const headers = parseCsvRow(lines[0]).map((header) => header.toLowerCase());
  const column = (...names) => headers.findIndex((header) => names.includes(header));
  const employeeIdColumn = column("employee id", "employeeid", "id");
  const employeeNameColumn = column("employee name", "employeename", "name");
  const roleColumn = column("role", "domain / role", "job title", "jobtitle");
  const joiningDateColumn = column("joining date", "joiningdate", "date");
  const statusColumn = column(
    isProbation ? "probation status" : "onboarding status",
    "status",
  );

  if (
    [employeeIdColumn, employeeNameColumn, roleColumn].includes(-1) ||
    (!isProbation && joiningDateColumn === -1)
  ) {
    throw new Error(
      isProbation
        ? "CSV headers must include Employee ID, Employee Name, and Domain / Role."
        : "CSV headers must include Employee ID, Employee Name, Role, and Joining Date.",
    );
  }

  const availableStatuses = isProbation
    ? PROBATION_STATUSES_FILTER
    : ONBOARDING_STATUSES_FILTER;

  return lines.slice(1).map((line, index) => {
    const values = parseCsvRow(line);
    const suppliedStatus = statusColumn >= 0 ? values[statusColumn] : "";
    const status =
      availableStatuses.find(
        (value) => value.toLowerCase() === suppliedStatus?.toLowerCase(),
      ) ?? availableStatuses[0];

    return {
      id: `${isProbation ? "probation" : "onboarding"}-upload-${Date.now()}-${index}`,
      employeeId: values[employeeIdColumn] || nextEmployeeId(existingRecords, index),
      employeeName: values[employeeNameColumn] ?? "",
      role: values[roleColumn] ?? "",
      ...(isProbation
        ? { status }
        : {
            joiningDate: values[joiningDateColumn] ?? "",
            onboardingStatus: status,
          }),
    };
  });
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date);
}

function statusClass(status) {
  if (status === "Onboarded" || status === "Confirmed") {
    return "onboarding-status onboarding-status--complete";
  }
  if (status === "Completed") {
    return "onboarding-status onboarding-status--completed";
  }
  if (status === "Extended") {
    return "onboarding-status onboarding-status--extended";
  }
  if (status === "Under Probation" || status === "Yet to Start") {
    return `onboarding-status onboarding-status--${status
      .toLowerCase()
      .replaceAll(" ", "-")}`;
  }
  return "onboarding-status onboarding-status--pending";
}

export default function OnboardingPage({
  onBack,
  mode = "onboarding",
  readOnly = false,
}) {
  const navigate = useNavigate();
  const isProbation = mode === "probation";
  const statusKey = isProbation ? "status" : "onboardingStatus";
  const statuses = isProbation
    ? PROBATION_STATUSES_FILTER
    : ONBOARDING_STATUSES_FILTER;
  const columns = isProbation ? PROBATION_COLUMNS : ONBOARDING_COLUMNS;
  const [records, setRecordsState] = useState(() =>
    getOnboardingRecords(isProbation ? "probation" : "onboarding"),
  );
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatus, setBulkStatus] = useState(
    isProbation ? PROBATION_STATUSES_FILTER[0] : "Onboarded",
  );
  const [confirmStatusUpdate, setConfirmStatusUpdate] = useState(false);

  function updateRecords(updater) {
    setRecordsState((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      setOnboardingRecords(isProbation ? "probation" : "onboarding", next);
      return next;
    });
  }
  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ key: "", direction: "asc" });
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(() =>
    isProbation ? INITIAL_PROBATION_FORM : INITIAL_ONBOARDING_FORM,
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const uploadRef = useRef(null);
  const filterRef = useRef(null);
  useEffect(() => {
    if (!message) return undefined;
    const timeoutId = window.setTimeout(() => setMessage(""), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  useEffect(() => {
    if (!filterOpen) return undefined;

    function closeFilter(event) {
      if (!filterRef.current?.contains(event.target)) {
        setFilterOpen(false);
      }
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") setFilterOpen(false);
    }

    document.addEventListener("pointerdown", closeFilter);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeFilter);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [filterOpen]);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = records.filter((record) => {
      const matchesQuery =
        !normalizedQuery ||
        [record.employeeId, record.employeeName, record.role].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        );
      const matchesDates =
        isProbation ||
        ((!filters.startDate || record.joiningDate >= filters.startDate) &&
          (!filters.endDate || record.joiningDate <= filters.endDate));
      return (
        matchesQuery &&
        matchesDates &&
        (!filters.status || record[statusKey] === filters.status)
      );
    });

    if (sort.key) {
      filtered.sort((left, right) => {
        if (sort.key === "pace20Score") {
          const a = left.pace20Score ?? -1;
          const b = right.pace20Score ?? -1;
          const result = a - b;
          return sort.direction === "asc" ? result : -result;
        }
        const result = String(left[sort.key] ?? "").localeCompare(
          String(right[sort.key] ?? ""),
          undefined,
          { numeric: true, sensitivity: "base" },
        );
        return sort.direction === "asc" ? result : -result;
      });
    }
    return filtered;
  }, [filters, isProbation, query, records, sort, statusKey]);

  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const visibleRecords = filteredRecords.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );
  const activeFilters = Object.values(filters).filter(Boolean).length;
  const visibleIds = visibleRecords.map((record) => record.id);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIdSet.has(id));
  const someVisibleSelected = visibleIds.some((id) => selectedIdSet.has(id));

  function toggleSelectRecord(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function toggleSelectAllVisible() {
    setSelectedIds((current) => {
      const currentSet = new Set(current);
      if (allVisibleSelected) {
        return current.filter((id) => !visibleIds.includes(id));
      }
      visibleIds.forEach((id) => currentSet.add(id));
      return Array.from(currentSet);
    });
  }

  function applyBulkStatusUpdate() {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    updateRecords((current) =>
      current.map((record) =>
        selectedIdSet.has(record.id)
          ? { ...record, [statusKey]: bulkStatus }
          : record,
      ),
    );
    setSelectedIds([]);
    setConfirmStatusUpdate(false);
    setError("");
    const itemLabel = isProbation
      ? count === 1
        ? "probation record"
        : "probation records"
      : count === 1
        ? "employee record"
        : "employee records";
    setMessage(`Updated ${count} ${itemLabel} to ${bulkStatus}.`);
  }

  function handleSort(key) {
    setSort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
    setPage(1);
  }

  function addRecord(event) {
    event.preventDefault();
    const record = {
      id: `${isProbation ? "probation" : "onboarding"}-added-${Date.now()}`,
      employeeId:
        form.employeeId.trim() || nextEmployeeId(records),
      employeeName: form.employeeName.trim(),
      role: form.role.trim(),
      ...(isProbation
        ? { status: "Yet to Start", pace20Score: null, pace20MonthlyScores: [] }
        : {
            joiningDate: form.joiningDate,
            onboardingStatus: "Pending",
          }),
    };
    updateRecords((current) => [record, ...current]);
    setForm(isProbation ? INITIAL_PROBATION_FORM : INITIAL_ONBOARDING_FORM);
    setAddOpen(false);
    setPage(1);
    setQuery("");
    setFilters(EMPTY_FILTERS);
    setMessage(
      `${record.employeeName} was added to the ${isProbation ? "probation records" : "onboarding list"}.`,
    );
  }

  /** Exports the ticked rows, or everything matching the search and filters. */
  function exportRecords() {
    const rows = selectedIds.length
      ? records.filter((record) => selectedIdSet.has(record.id))
      : filteredRecords;
    if (!rows.length) {
      setMessage("");
      setError("There are no records to export.");
      return;
    }
    const fields = [
      ...columns.map((column) => [column.label, column.key]),
      [isProbation ? "Probation Status" : "Onboarding Status", statusKey],
    ];
    const cell = (value) => {
      let text = String(value ?? "");
      // Stop a spreadsheet from running user text as a formula.
      if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
      return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };
    const lines = [
      fields.map(([header]) => cell(header)).join(","),
      ...rows.map((row) => fields.map(([, key]) => cell(row[key])).join(",")),
    ];
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${isProbation ? "probation" : "onboarding"}-records.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setError("");
    setMessage(`Exported ${rows.length} ${rows.length === 1 ? "record" : "records"}.`);
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const uploadedRecords = parseUploadedCsv(await file.text(), isProbation, records);
      if (uploadedRecords.some((record) => !record.employeeName || !record.role)) {
        throw new Error("Every uploaded row must include an employee name and role.");
      }
      updateRecords((current) => [...uploadedRecords, ...current]);
      setPage(1);
      setQuery("");
      setFilters(EMPTY_FILTERS);
      setError("");
      setMessage(`${uploadedRecords.length} employee records were uploaded.`);
    } catch (uploadError) {
      setMessage("");
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The employee file could not be uploaded.",
      );
    }
  }

  return (
    <div className="ijp onboarding-page">
      <header className="ijp-header onboarding-page__header">
        <button
          type="button"
          className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg"
          onClick={onBack}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 className="ijp-header__title">
            {isProbation ? "Probation Records" : "Onboarding Process"}
          </h1>
          <p className="ijp-header__sub">
            {isProbation
              ? "Review and track employee probation confirmation records."
              : "Track new hire onboarding status and employee profile completion."}
          </p>
        </div>
        {!readOnly && (
          <div className="onboarding-actions">
            <button
              type="button"
              className="ijp-btn ijp-btn--primary onboarding-action-button"
              onClick={() => {
                setError("");
                setAddOpen(true);
              }}
            >
              <PlusIcon width={16} height={16} />
              Add
            </button>
            <button
              type="button"
              className="ijp-btn ijp-btn--soft onboarding-action-button"
              onClick={() => uploadRef.current?.click()}
            >
              <UploadIcon width={16} height={16} />
              Upload
            </button>
            <button
              type="button"
              className="ijp-btn ijp-btn--soft onboarding-action-button"
              onClick={exportRecords}
            >
              <ExportIcon />
              Export
            </button>
            <input
              ref={uploadRef}
              type="file"
              accept=".csv,text/csv"
              className="onboarding-file-input"
              aria-label={`Upload ${isProbation ? "probation" : "onboarding"} CSV`}
              onChange={handleUpload}
            />
          </div>
        )}
      </header>

      <section
        className="ijp-card onboarding-card"
        aria-label={isProbation ? "Probation records" : "Onboarding records"}
      >
        <div className="ijp-card__head">
          <div>
            <h2 className="ijp-card__title">
              {isProbation ? "Employee Probation Records" : "Employee Onboarding Records"}
            </h2>
            <p className="ijp-card__sub">
              {PAGE_SIZE} {isProbation ? "records" : "requests"} per page ·{" "}
              {isProbation ? "Historical probation records" : "Historical onboarding records"}
            </p>
          </div>
          <div className="ijp-toolbar">
            <label className="ijp-search">
              <SearchIcon />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by employee, ID or role"
                aria-label="Search by employee, ID or role"
              />
            </label>
            <div className="ijp-filter-wrap" ref={filterRef}>
              <button
                type="button"
                data-ijp-filter-toggle
                className={`ijp-filter-btn${activeFilters ? " has-active" : ""}`}
                aria-label={`Filter ${isProbation ? "probation" : "onboarding"} records`}
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((open) => !open)}
              >
                <FilterIcon width={24} height={24} />
                {activeFilters > 0 && (
                  <span className="ijp-filter-btn__dot">{activeFilters}</span>
                )}
              </button>
              {filterOpen && (
                <RecordsFilter
                  filters={filters}
                  statuses={statuses}
                  isProbation={isProbation}
                  onApply={(next) => {
                    setFilters(next);
                    setPage(1);
                  }}
                  onClear={() => {
                    setFilters(EMPTY_FILTERS);
                    setPage(1);
                  }}
                  onClose={() => setFilterOpen(false)}
                />
              )}
            </div>
          </div>
        </div>

        {error && (
          <p className="onboarding-notice is-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <div className="onboarding-toast" role="status" aria-live="polite">
            <span className="onboarding-toast__icon" aria-hidden="true">
              <CheckIcon width={12} height={12} />
            </span>
            <span className="onboarding-toast__content">
              <span className="onboarding-toast__title">Success</span>
              <span className="onboarding-toast__message">{message}</span>
            </span>
            <button
              type="button"
              className="onboarding-toast__dismiss"
              aria-label="Dismiss notification"
              onClick={() => setMessage("")}
            >
              <CloseIcon width={12} height={12} />
            </button>
          </div>
        )}

        {!readOnly && selectedIds.length > 0 && (
          <div className="onboarding-bulk-bar" role="region" aria-label="Bulk status update">
            <div className="onboarding-bulk-bar__info">
              <strong>{selectedIds.length} selected</strong>
              <button
                type="button"
                className="ijp-link-btn"
                onClick={() => setSelectedIds([])}
              >
                Clear selection
              </button>
            </div>
            <div className="onboarding-bulk-bar__controls">
              <label className="onboarding-bulk-bar__label">
                <span>Status</span>
                <select
                  className="ijp-input onboarding-bulk-select"
                  aria-label={
                    isProbation
                      ? "Target probation status"
                      : "Target onboarding status"
                  }
                  value={bulkStatus}
                  onChange={(event) => setBulkStatus(event.target.value)}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="ijp-btn ijp-btn--primary onboarding-bulk-btn"
                onClick={() => setConfirmStatusUpdate(true)}
              >
                Update Status
              </button>
            </div>
          </div>
        )}

        <div className="ijp-table-wrap onboarding-table-wrap">
          <table
            className="ijp-table hr-table onboarding-table"
          >
            <thead>
              <tr>
                {!readOnly && (
                  <th className="onboarding-col-check">
                    <input
                      type="checkbox"
                      className="onboarding-checkbox"
                      checked={allVisibleSelected}
                      ref={(el) => {
                        if (el) {
                          el.indeterminate = someVisibleSelected && !allVisibleSelected;
                        }
                      }}
                      onChange={toggleSelectAllVisible}
                      aria-label="Select all visible records"
                    />
                  </th>
                )}
                {columns.map((column) => (
                  <th
                    key={column.key}
                    aria-sort={
                      sort.key === column.key
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      className="ijp-th-btn"
                      onClick={() => handleSort(column.key)}
                    >
                      {column.label}
                      <SortIcon
                        dir={sort.key === column.key ? sort.direction : undefined}
                      />
                    </button>
                  </th>
                ))}
                <th>{isProbation ? "Status" : "Onboarding Status"}</th>
              </tr>
            </thead>
            <tbody>
              {visibleRecords.length ? (
                visibleRecords.map((record) => {
                  const isSelected = !readOnly && selectedIdSet.has(record.id);
                  const rowActivation = readOnly
                    ? {}
                    : rowActivationProps(
                        () => toggleSelectRecord(record.id),
                        `Select ${record.employeeName}`,
                      );
                  return (
                    <tr
                      key={record.id}
                      {...rowActivation}
                      className={[rowActivation.className, isSelected ? "is-selected" : ""]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {!readOnly && (
                        <td className="onboarding-col-check">
                          <input
                            type="checkbox"
                            className="onboarding-checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectRecord(record.id)}
                            aria-label={`Select ${record.employeeName}`}
                          />
                        </td>
                      )}
                      <td className="onboarding-id" title={record.employeeId}>{record.employeeId}</td>
                      <td>
                        {!isProbation ? (
                          <button
                            type="button"
                            className="onboarding-name-link"
                            onClick={() =>
                              navigate(onboardingProfilePath(record.employeeId), {
                                state: { onboardingRecord: record },
                              })
                            }
                            aria-label={`View profile for ${record.employeeName}`}
                          >
                            {record.employeeName}
                          </button>
                        ) : (
                          record.employeeName
                        )}
                      </td>
                      <td title={record.role}>{record.role}</td>
                      {isProbation ? (
                        <td
                          className="onboarding-pace-cell"
                          title={
                            record.pace20MonthlyScores?.length
                              ? `6-Month PACE-20: ${record.pace20MonthlyScores
                                  .map((score, idx) => `M${idx + 1}: ${score}`)
                                  .join(" · ")}`
                              : undefined
                          }
                        >
                          {record.pace20Score != null
                            ? `${Number(record.pace20Score).toFixed(1)} / 20`
                            : "—"}
                        </td>
                      ) : (
                        <td>{formatDate(record.joiningDate)}</td>
                      )}
                      <td>
                        <span className={statusClass(record[statusKey])}>
                          <i aria-hidden="true" />
                          {record[statusKey]}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td className="onboarding-empty" colSpan={columns.length + 2}>
                    No employee records match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          totalPages={pageCount}
          total={filteredRecords.length}
          pageSize={PAGE_SIZE}
          label={isProbation ? "probation records" : "requests"}
          onChange={setPage}
        />
      </section>

      {addOpen && (
        <AddEmployeeModal
          form={form}
          onChange={setForm}
          isProbation={isProbation}
          onClose={() => setAddOpen(false)}
          onSubmit={addRecord}
        />
      )}

      {confirmStatusUpdate && (
        <ConfirmModal
          title={
            isProbation
              ? "Update probation status?"
              : "Update onboarding status?"
          }
          message={`Change status for ${selectedIds.length} selected ${
            selectedIds.length === 1 ? "employee" : "employees"
          } to “${bulkStatus}”?`}
          confirmLabel="Update Status"
          confirmTone="primary"
          onConfirm={applyBulkStatusUpdate}
          onClose={() => setConfirmStatusUpdate(false)}
        />
      )}
    </div>
  );
}

function AddEmployeeModal({
  form,
  onChange,
  isProbation,
  onClose,
  onSubmit,
}) {
  function updateField(key) {
    return (event) =>
      onChange((current) => ({ ...current, [key]: event.target.value }));
  }

  return (
    <Modal
      title="Add Employee"
      subtitle={`Add an employee to the ${isProbation ? "probation records" : "onboarding process"}.`}
      onClose={onClose}
      width={560}
      className="onboarding-modal"
      footer={
        <>
          <button
            type="button"
            className="ijp-btn ijp-btn--outline"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="ijp-btn ijp-btn--primary"
            form="onboarding-add-form"
          >
            Add Employee
          </button>
        </>
      }
    >
      <form
        id="onboarding-add-form"
        className="onboarding-form"
        onSubmit={onSubmit}
      >
        <label className="ijp-field">
          <span className="ijp-label">Employee ID</span>
          <input
            className="ijp-input"
            value={form.employeeId}
            onChange={updateField("employeeId")}
            placeholder="e.g. ZeAI1150 (generated if blank)"
            pattern="ZeAI[0-9]+"
            title="Use the format ZeAI1234"
          />
        </label>
        <label className="ijp-field">
          <span className="ijp-label">Employee Name</span>
          <input
            className="ijp-input"
            value={form.employeeName}
            onChange={updateField("employeeName")}
            required
          />
        </label>
        <label className="ijp-field">
          <span className="ijp-label">
            {isProbation ? "Domain / Role" : "Role"}
          </span>
          <input
            className="ijp-input"
            value={form.role}
            onChange={updateField("role")}
            required
          />
        </label>
        {!isProbation && (
          <label className="ijp-field">
            <span className="ijp-label">Joining Date</span>
            <input
              className="ijp-input"
              type="date"
              value={form.joiningDate}
              onChange={updateField("joiningDate")}
              required
            />
          </label>
        )}
      </form>
    </Modal>
  );
}

/** Filter panel in the same layout as the IJP filter (Start / End date + dropdown, Clear / Apply). */
function RecordsFilter({ filters, statuses, isProbation, onApply, onClear, onClose }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState("");

  const set = (key) => (event) => {
    setDraft((current) => ({ ...current, [key]: event.target.value }));
    setError("");
  };

  function apply() {
    if (!isProbation && draft.startDate && draft.endDate && draft.startDate > draft.endDate) {
      setError("End date must be on or after start date.");
      return;
    }
    onApply(draft);
    onClose();
  }

  function clear() {
    setDraft(EMPTY_FILTERS);
    setError("");
    onClear();
    onClose();
  }

  return (
    <div className="ijp-filter" role="dialog" aria-label="Filter records">
      <div className="ijp-filter__head">
        <h3>Filter</h3>
        <button
          type="button"
          className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--sm"
          onClick={onClose}
          aria-label="Close filter"
        >
          <CloseIcon width={16} height={16} />
        </button>
      </div>
      <div className="ijp-filter__grid">
        {!isProbation && (
          <>
            <label className="ijp-field">
              <span className="ijp-label">Start Date</span>
              <DateInput
                type="date"
                className="ijp-input"
                value={draft.startDate}
                onChange={set("startDate")}
              />
            </label>
            <label className="ijp-field">
              <span className="ijp-label">End Date</span>
              <DateInput
                type="date"
                className="ijp-input"
                value={draft.endDate}
                min={draft.startDate || undefined}
                onChange={set("endDate")}
              />
            </label>
          </>
        )}
        <label className="ijp-field ijp-field--wide">
          <span className="ijp-label">{isProbation ? "Probation Status" : "Onboarding Status"}</span>
          <select className="ijp-input" value={draft.status} onChange={set("status")}>
            <option value="">Select</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p className="ijp-error" role="alert">
          {error}
        </p>
      )}
      <div className="ijp-filter__actions">
        <button type="button" className="ijp-btn ijp-btn--outline" onClick={clear}>
          Clear
        </button>
        <button type="button" className="ijp-btn ijp-btn--primary" onClick={apply}>
          Apply
        </button>
      </div>
    </div>
  );
}
