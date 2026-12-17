import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
  SortIcon,
  UploadIcon,
} from "../../ijp/components/icons";
import Modal from "../../ijp/components/Modal";
import Pagination from "../../ijp/components/Pagination";
import {
  MOCK_PROBATION_RECORDS,
  MOCK_ONBOARDING_RECORDS,
  ONBOARDING_STATUSES_FILTER,
  PROBATION_STATUSES_FILTER,
} from "../services/mockOnboardingData";
import "../../ijp/styles/ijp.css";
import "../styles/onboarding.css";

const PAGE_SIZE = 10;
const INITIAL_ONBOARDING_FORM = {
  employeeId: "",
  employeeName: "",
  role: "",
  joiningDate: "",
  onboardingStatus: "Pending",
};

const INITIAL_PROBATION_FORM = {
  employeeId: "",
  employeeName: "",
  role: "",
  status: "Pending",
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

function parseUploadedCsv(text, isProbation) {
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
      employeeId: values[employeeIdColumn] || `ZE-${Date.now() + index}`,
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

function exportCsv(records, isProbation) {
  const rows = isProbation
    ? [
        ["Employee ID", "Employee Name", "Domain / Role", "Status"],
        ...records.map((record) => [
          record.employeeId,
          record.employeeName,
          record.role,
          record.status,
        ]),
      ]
    : [
        ["Employee ID", "Employee Name", "Role", "Joining Date", "Onboarding Status"],
        ...records.map((record) => [
          record.employeeId,
          record.employeeName,
          record.role,
          record.joiningDate,
          record.onboardingStatus,
        ]),
      ];
  const csv = rows
    .map((row) =>
      row
        .map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`)
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = isProbation
    ? "probation-records.csv"
    : "onboarding-process.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function OnboardingPage({ onBack, mode = "onboarding" }) {
  const isProbation = mode === "probation";
  const statusKey = isProbation ? "status" : "onboardingStatus";
  const statuses = isProbation
    ? PROBATION_STATUSES_FILTER
    : ONBOARDING_STATUSES_FILTER;
  const columns = isProbation ? PROBATION_COLUMNS : ONBOARDING_COLUMNS;
  const [records, setRecords] = useState(() =>
    isProbation ? MOCK_PROBATION_RECORDS : MOCK_ONBOARDING_RECORDS,
  );
  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [draftStatus, setDraftStatus] = useState("");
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
      return (
        matchesQuery && (!statusFilter || record[statusKey] === statusFilter)
      );
    });

    if (sort.key) {
      filtered.sort((left, right) => {
        const result = String(left[sort.key] ?? "").localeCompare(
          String(right[sort.key] ?? ""),
          undefined,
          { numeric: true, sensitivity: "base" },
        );
        return sort.direction === "asc" ? result : -result;
      });
    }
    return filtered;
  }, [query, records, sort, statusFilter, statusKey]);

  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const visibleRecords = filteredRecords.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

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
        form.employeeId.trim() ||
        `ZE-${String(1042 + records.length).padStart(4, "0")}`,
      employeeName: form.employeeName.trim(),
      role: form.role.trim(),
      ...(isProbation
        ? { status: form.status }
        : {
            joiningDate: form.joiningDate,
            onboardingStatus: form.onboardingStatus,
          }),
    };
    setRecords((current) => [record, ...current]);
    setForm(isProbation ? INITIAL_PROBATION_FORM : INITIAL_ONBOARDING_FORM);
    setAddOpen(false);
    setPage(1);
    setQuery("");
    setStatusFilter("");
    setMessage(
      `${record.employeeName} was added to the ${isProbation ? "probation records" : "onboarding list"}.`,
    );
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const uploadedRecords = parseUploadedCsv(await file.text(), isProbation);
      if (uploadedRecords.some((record) => !record.employeeName || !record.role)) {
        throw new Error("Every uploaded row must include an employee name and role.");
      }
      setRecords((current) => [...uploadedRecords, ...current]);
      setPage(1);
      setQuery("");
      setStatusFilter("");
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

  function applyStatusFilter() {
    setStatusFilter(draftStatus);
    setPage(1);
    setFilterOpen(false);
  }

  function clearStatusFilter() {
    setStatusFilter("");
    setDraftStatus("");
    setPage(1);
    setFilterOpen(false);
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
        <h1 className="ijp-header__title">
          {isProbation ? "Probation Records" : "Onboarding Process"}
        </h1>
      </header>

      <section
        className="onboarding-card"
        aria-label={isProbation ? "Probation records" : "Onboarding records"}
      >
        <div className="onboarding-toolbar">
          <label className="ijp-search onboarding-search">
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search Employees"
              aria-label="Search employees"
            />
            <SearchIcon width={17} height={17} />
          </label>

          <div className="onboarding-filter-wrap" ref={filterRef}>
            <button
              type="button"
              className={`onboarding-filter-button${statusFilter ? " has-active" : ""}`}
              aria-label={`Filter ${isProbation ? "probation" : "onboarding"} records`}
              aria-expanded={filterOpen}
              onClick={() => {
                setDraftStatus(statusFilter);
                setFilterOpen((open) => !open);
              }}
            >
              <FilterIcon width={16} height={16} />
              <span>Filter</span>
            </button>
            {filterOpen && (
              <div className="onboarding-filter-popover" role="dialog" aria-label="Filter records">
                <label className="ijp-field">
                  <span className="ijp-label">
                    {isProbation ? "Probation Status" : "Onboarding Status"}
                  </span>
                  <select
                    className="ijp-input"
                    value={draftStatus}
                    onChange={(event) => setDraftStatus(event.target.value)}
                  >
                    <option value="">All statuses</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="onboarding-filter-actions">
                  <button
                    type="button"
                    className="ijp-btn ijp-btn--outline ijp-btn--sm"
                    onClick={clearStatusFilter}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    className="ijp-btn ijp-btn--primary ijp-btn--sm"
                    onClick={applyStatusFilter}
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="onboarding-actions">
            <button
              type="button"
              className="ijp-btn ijp-btn--primary onboarding-action-button"
              onClick={() => {
                setError("");
                setAddOpen(true);
              }}
            >
              <PlusIcon width={15} height={15} />
              Add
            </button>
            <button
              type="button"
              className="ijp-btn ijp-btn--soft onboarding-action-button"
              onClick={() => uploadRef.current?.click()}
            >
              <UploadIcon width={15} height={15} />
              Upload
            </button>
            <input
              ref={uploadRef}
              type="file"
              accept=".csv,text/csv"
              className="onboarding-file-input"
              aria-label={`Upload ${isProbation ? "probation" : "onboarding"} CSV`}
              onChange={handleUpload}
            />
            <button
              type="button"
              className="ijp-btn ijp-btn--soft onboarding-action-button"
              onClick={() => exportCsv(filteredRecords, isProbation)}
            >
              <DownloadIcon />
              Export
            </button>
          </div>
        </div>

        {(message || error) && (
          <p
            className={`onboarding-notice${error ? " is-error" : ""}`}
            role={error ? "alert" : "status"}
          >
            {error || message}
          </p>
        )}

        <div className="ijp-table-wrap onboarding-table-wrap">
          <table
            className={`ijp-table hr-table onboarding-table${isProbation ? " onboarding-table--probation" : ""}`}
          >
            <thead>
              <tr>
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
                        width={12}
                        height={12}
                      />
                    </button>
                  </th>
                ))}
                <th>{isProbation ? "Status" : "Onboarding Status"}</th>
              </tr>
            </thead>
            <tbody>
              {visibleRecords.length ? (
                visibleRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="onboarding-id">{record.employeeId}</td>
                    <td>{record.employeeName}</td>
                    <td title={record.role}>{record.role}</td>
                    {!isProbation && <td>{formatDate(record.joiningDate)}</td>}
                    <td>
                      <span className={statusClass(record[statusKey])}>
                        <i aria-hidden="true" />
                        {record[statusKey]}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="onboarding-empty" colSpan={columns.length + 1}>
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
          statuses={statuses}
          onClose={() => setAddOpen(false)}
          onSubmit={addRecord}
        />
      )}
    </div>
  );
}

function AddEmployeeModal({
  form,
  onChange,
  isProbation,
  statuses,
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
            placeholder="Generated if left blank"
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
        <label className="ijp-field">
          <span className="ijp-label">
            {isProbation ? "Status" : "Onboarding Status"}
          </span>
          <select
            className="ijp-input"
            value={isProbation ? form.status : form.onboardingStatus}
            onChange={updateField(isProbation ? "status" : "onboardingStatus")}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </form>
    </Modal>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12m-5-5 5 5 5-5M4 20h16" />
    </svg>
  );
}
