import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon } from "@/assets/icons";
import DateInput from "@/components/common/DateInput";
import ConfirmModal from "@/features/hrManager/recruitment/ijp/ConfirmModal";
import {
  ArrowLeftIcon,
  CloseIcon,
  FilterIcon,
  SearchIcon,
  SortIcon,
} from "@/features/recruitment/ijp/components/icons";
import Modal from "@/features/recruitment/ijp/components/Modal";
import Pagination from "@/features/recruitment/ijp/components/Pagination";
import { rowActivationProps } from "@/utils/rowActivation";
import {
  INITIAL_PROFILE_UPDATE_REQUESTS,
  PROFILE_UPDATE_SECTIONS,
  PROFILE_UPDATE_STATUSES,
} from "../data/profileUpdateRequests.data";
import "@/features/recruitment/ijp/styles/ijp.css";
import "@/features/hrManager/recruitment/ijp/manage.css";
import "@/features/hrManager/recruitment/onboarding/styles/onboarding.css";
import "../styles/profileUpdate.css";

const PAGE_SIZE = 10;
const EMPTY_FILTERS = { startDate: "", endDate: "", section: "", status: "" };

const COLUMNS = [
  { key: "employeeId", label: "Employee ID" },
  { key: "employeeName", label: "Employee Name" },
  { key: "section", label: "Section" },
  { key: "summary", label: "Requested Changes" },
  { key: "requestedOn", label: "Requested On" },
];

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

/** HR Manager: General > Configurations > Profile Update. Review and approve/reject employee profile change requests. */
export default function ProfileUpdatePage({ onBack }) {
  const [requests, setRequests] = useState(INITIAL_PROFILE_UPDATE_REQUESTS);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState({ key: "", direction: "asc" });
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // { request, nextStatus }
  const [toast, setToast] = useState("");
  const filterRef = useRef(null);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!filterOpen) return undefined;
    function closeOnOutside(event) {
      if (!filterRef.current?.contains(event.target)) setFilterOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") setFilterOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [filterOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = requests.filter((item) => {
      const matchesQuery =
        !q ||
        [item.employeeId, item.employeeName, item.section, item.summary].some(
          (val) => val.toLowerCase().includes(q),
        );
      const matchesDate =
        (!filters.startDate || item.requestedOn >= filters.startDate) &&
        (!filters.endDate || item.requestedOn <= filters.endDate);
      return (
        matchesQuery &&
        matchesDate &&
        (!filters.section || item.section === filters.section) &&
        (!filters.status || item.status === filters.status)
      );
    });

    if (sort.key) {
      list.sort((a, b) => {
        const res = String(a[sort.key] ?? "").localeCompare(
          String(b[sort.key] ?? ""),
          undefined,
          { numeric: true, sensitivity: "base" },
        );
        return sort.direction === "asc" ? res : -res;
      });
    }
    return list;
  }, [requests, query, filters, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const activeFilters = Object.values(filters).filter(Boolean).length;

  function handleSort(key) {
    setSort((curr) => ({
      key,
      direction: curr.key === key && curr.direction === "asc" ? "desc" : "asc",
    }));
    setPage(1);
  }

  function confirmDecision() {
    if (!pendingAction) return;
    const { request, nextStatus } = pendingAction;
    setRequests((curr) =>
      curr.map((item) =>
        item.id === request.id
          ? { ...item, status: nextStatus, reviewedBy: "Gray Williams" }
          : item,
      ),
    );
    setViewing((curr) =>
      curr?.id === request.id
        ? { ...curr, status: nextStatus, reviewedBy: "Gray Williams" }
        : curr,
    );
    setPendingAction(null);
    setToast(
      `${nextStatus} profile update request for ${request.employeeName}.`,
    );
  }

  return (
    <div className="ijp profile-update-page">
      <header className="ijp-header">
        <button
          type="button"
          className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg"
          onClick={onBack}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1 className="ijp-header__title">Profile Update</h1>
          <p className="ijp-header__sub">
            Review and approve employee profile change requests.
          </p>
        </div>
      </header>

      <section
        className="ijp-card profile-update-card"
        aria-label="Profile update requests"
      >
        <div className="ijp-card__head">
          <div>
            <h2 className="ijp-card__title">Profile Update Requests</h2>
            <p className="ijp-card__sub">
              {PAGE_SIZE} requests per page · Historical profile update requests
            </p>
          </div>
          <div className="ijp-toolbar">
            <label className="ijp-search">
              <SearchIcon />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by employee, ID or section"
                aria-label="Search by employee, ID or section"
              />
            </label>
            <div className="ijp-filter-wrap" ref={filterRef}>
              <button
                type="button"
                data-ijp-filter-toggle
                className={`ijp-filter-btn${activeFilters ? " has-active" : ""}`}
                aria-label="Filter profile update requests"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((o) => !o)}
              >
                <FilterIcon width={24} height={24} />
                {activeFilters > 0 && (
                  <span className="ijp-filter-btn__dot">{activeFilters}</span>
                )}
              </button>
              {filterOpen && (
                <ProfileUpdateFilterPopover
                  filters={filters}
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

        {toast && (
          <div className="onboarding-toast" role="status" aria-live="polite">
            <span className="onboarding-toast__icon" aria-hidden="true">
              <CheckIcon width={12} height={12} />
            </span>
            <span className="onboarding-toast__content">
              <span className="onboarding-toast__title">Success</span>
              <span className="onboarding-toast__message">{toast}</span>
            </span>
            <button
              type="button"
              className="onboarding-toast__dismiss"
              aria-label="Dismiss notification"
              onClick={() => setToast("")}
            >
              <CloseIcon width={12} height={12} />
            </button>
          </div>
        )}

        <div className="ijp-table-wrap">
          <table className="ijp-table hr-table profile-update-table">
            <thead>
              <tr>
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    aria-sort={
                      sort.key === col.key
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      className="ijp-th-btn"
                      onClick={() => handleSort(col.key)}
                    >
                      {col.label}
                      <SortIcon
                        dir={sort.key === col.key ? sort.direction : undefined}
                      />
                    </button>
                  </th>
                ))}
                <th>Status</th>
                <th className="ijp-th-action">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.length ? (
                visible.map((row) => (
                  <tr
                    key={row.id}
                    {...rowActivationProps(
                      () => setViewing(row),
                      `View profile update request for ${row.employeeName}`,
                    )}
                  >
                    <td className="profile-update-id">{row.employeeId}</td>
                    <td>{row.employeeName}</td>
                    <td>{row.section}</td>
                    <td title={row.summary}>{row.summary}</td>
                    <td>{formatDate(row.requestedOn)}</td>
                    <td>
                      <span
                        className={`profile-update-status profile-update-status--${row.status.toLowerCase()}`}
                      >
                        <i aria-hidden="true" />
                        {row.status}
                      </span>
                    </td>
                    <td className="ijp-td-action">
                      <div className="ijp-actions">
                        <button
                          type="button"
                          className="ijp-btn ijp-btn--soft ijp-btn--sm"
                          onClick={() => setViewing(row)}
                        >
                          View Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="onboarding-empty" colSpan={COLUMNS.length + 2}>
                    No profile update requests match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          label="requests"
          onChange={setPage}
        />
      </section>

      {viewing && (
        <Modal
          title={`${viewing.employeeName} · ${viewing.section}`}
          subtitle={`${viewing.employeeId} · ${viewing.department} · Requested ${formatDate(viewing.requestedOn)}`}
          width={760}
          onClose={() => setViewing(null)}
          footer={
            viewing.status === "Pending" ? (
              <>
                <button
                  type="button"
                  className="ijp-btn ijp-btn--soft"
                  onClick={() => setViewing(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="ijp-btn ijpm-btn--reject"
                  onClick={() =>
                    setPendingAction({ request: viewing, nextStatus: "Rejected" })
                  }
                >
                  Reject
                </button>
                <button
                  type="button"
                  className="ijp-btn ijp-btn--primary"
                  onClick={() =>
                    setPendingAction({ request: viewing, nextStatus: "Approved" })
                  }
                >
                  Approve
                </button>
              </>
            ) : (
              <button
                type="button"
                className="ijp-btn ijp-btn--primary"
                onClick={() => setViewing(null)}
              >
                Close
              </button>
            )
          }
        >
          <div className="ijp-summary">
            <div>
              <p className="ijp-summary__line">{viewing.summary}</p>
              <p className="ijp-summary__sub">
                {viewing.reviewedBy
                  ? `Reviewed by ${viewing.reviewedBy}`
                  : "Awaiting HR Manager review"}
              </p>
            </div>
            <div className="ijp-chips">
              <span
                className={`profile-update-status profile-update-status--${viewing.status.toLowerCase()}`}
              >
                <i aria-hidden="true" />
                {viewing.status}
              </span>
            </div>
          </div>

          <section className="ijp-section">
            <h3>Requested Field Changes</h3>
            <div className="profile-update-diffs">
              {viewing.changes.map((diff) => (
                <div className="profile-update-diff" key={diff.field}>
                  <div className="profile-update-diff__field">{diff.field}</div>
                  <div className="profile-update-diff__values">
                    <div>
                      <span>Current Value</span>
                      <strong>{diff.previousValue}</strong>
                    </div>
                    <div className="profile-update-diff__requested">
                      <span>Requested Value</span>
                      <strong>{diff.requestedValue}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </Modal>
      )}

      {pendingAction && (
        <ConfirmModal
          title={
            pendingAction.nextStatus === "Approved"
              ? "Approve profile update?"
              : "Reject profile update?"
          }
          message={
            pendingAction.nextStatus === "Approved"
              ? `Apply requested ${pendingAction.request.section.toLowerCase()} changes for ${pendingAction.request.employeeName}?`
              : `Reject the requested ${pendingAction.request.section.toLowerCase()} changes for ${pendingAction.request.employeeName}?`
          }
          confirmLabel={
            pendingAction.nextStatus === "Approved" ? "Approve" : "Reject"
          }
          confirmTone={
            pendingAction.nextStatus === "Approved" ? "primary" : "danger"
          }
          onConfirm={confirmDecision}
          onClose={() => setPendingAction(null)}
        />
      )}
    </div>
  );
}

function ProfileUpdateFilterPopover({ filters, onApply, onClear, onClose }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState("");

  const set = (key) => (e) => {
    setDraft((curr) => ({ ...curr, [key]: e.target.value }));
    setError("");
  };

  function apply() {
    if (draft.startDate && draft.endDate && draft.startDate > draft.endDate) {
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
    <div className="ijp-filter" role="dialog" aria-label="Filter profile updates">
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
        <label className="ijp-field">
          <span className="ijp-label">Section</span>
          <select
            className="ijp-input"
            value={draft.section}
            onChange={set("section")}
          >
            <option value="">Select</option>
            {PROFILE_UPDATE_SECTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="ijp-field">
          <span className="ijp-label">Status</span>
          <select
            className="ijp-input"
            value={draft.status}
            onChange={set("status")}
          >
            <option value="">Select</option>
            {PROFILE_UPDATE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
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
