import { useEffect, useMemo, useRef, useState } from "react";
import { CloseIcon } from "@/assets/icons";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import {
  ACTIVITY_ACTIONS,
  ACTIVITY_RECORDS,
  ACTIVITY_STATUSES,
  ACTIVITY_USERS,
  type ActivityRecord,
} from "../data/activityMonitoring.data";
import "./ActivityMonitoringPage.css";

const PAGE_SIZE = 10;

interface Filters {
  startDate: string;
  endDate: string;
  status: string;
  userId: string;
  action: string;
}

const EMPTY_FILTERS: Filters = {
  startDate: "",
  endDate: "",
  status: "",
  userId: "",
  action: "",
};

function formatTimestamp(value: string): string {
  const [date, time] = value.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const label = new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  return `${label} · ${time}`;
}

function applyFilters(
  records: ActivityRecord[],
  searchTerm: string,
  filters: Filters,
): ActivityRecord[] {
  const term = searchTerm.trim().toLowerCase();
  return records.filter((record) => {
    const date = record.timestamp.slice(0, 10);
    if (
      term &&
      ![record.userName, record.userId, record.action, record.status].some(
        (field) => field.toLowerCase().includes(term),
      )
    ) {
      return false;
    }
    if (filters.startDate && date < filters.startDate) return false;
    if (filters.endDate && date > filters.endDate) return false;
    if (filters.status && record.status !== filters.status) return false;
    if (filters.userId && record.userId !== filters.userId) return false;
    if (filters.action && record.action !== filters.action) return false;
    return true;
  });
}

/** HR Manager: Configurations > Activity Monitoring. Read-only log of attendance actions. */
export function ActivityMonitoringPage({ onBack }: { onBack: () => void }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen) return undefined;
    function closeOnOutsideClick(event: MouseEvent) {
      if (!filterRef.current?.contains(event.target as Node)) setFilterOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filterOpen]);

  const filtered = useMemo(
    () => applyFilters(ACTIVITY_RECORDS, searchTerm, filters),
    [searchTerm, filters],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const first = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const last = Math.min(currentPage * PAGE_SIZE, filtered.length);
  const hasActiveFilters = Object.values(filters).some(Boolean);

  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="activity-page">
      <header className="activity-page__heading">
        <PageBackButton onClick={onBack} />
        <h1>Activity Monitoring</h1>
      </header>

      <section className="activity-card card" aria-labelledby="activity-monitor-title">
        <header className="activity-card__header">
          <div>
            <h2 id="activity-monitor-title">Activity Monitor</h2>
            <p>{PAGE_SIZE} records per page · Historical Activity Monitor records</p>
          </div>
          <div className="activity-card__tools">
            <label className="activity-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.2 4.2" />
              </svg>
              <input
                type="search"
                aria-label="Search activity records"
                placeholder="Search"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setPage(1);
                }}
              />
            </label>
            <div className="activity-filter" ref={filterRef}>
              <button
                type="button"
                className={`activity-filter__button${hasActiveFilters ? " has-filters" : ""}`}
                aria-label="Filter activity records"
                aria-expanded={filterOpen}
                aria-haspopup="dialog"
                onClick={() => {
                  if (!filterOpen) setDraft(filters);
                  setFilterOpen((open) => !open);
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M7 12h10M10 17h4" />
                </svg>
              </button>
              {filterOpen && (
                <section
                  className="activity-filter__popover"
                  role="dialog"
                  aria-label="Filter activity records"
                >
                  <header>
                    <h3>Filter</h3>
                    <button
                      type="button"
                      aria-label="Close filters"
                      onClick={() => setFilterOpen(false)}
                    >
                      <CloseIcon />
                    </button>
                  </header>
                  <div className="activity-filter__grid">
                    <div>
                      <span>Start Date</span>
                      <DateFilterInput
                        ariaLabel="Start date"
                        value={draft.startDate}
                        onChange={(value) => update("startDate", value)}
                      />
                    </div>
                    <div>
                      <span>End Date</span>
                      <DateFilterInput
                        ariaLabel="End date"
                        value={draft.endDate}
                        onChange={(value) => update("endDate", value)}
                      />
                    </div>
                    <label>
                      <span>Status</span>
                      <select
                        value={draft.status}
                        onChange={(event) => update("status", event.target.value)}
                      >
                        <option value="">All</option>
                        {ACTIVITY_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Users</span>
                      <select
                        value={draft.userId}
                        onChange={(event) => update("userId", event.target.value)}
                      >
                        <option value="">All</option>
                        {ACTIVITY_USERS.map((user) => (
                          <option key={user.userId} value={user.userId}>
                            {user.userName}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Action Type</span>
                      <select
                        value={draft.action}
                        onChange={(event) => update("action", event.target.value)}
                      >
                        <option value="">All</option>
                        {ACTIVITY_ACTIONS.map((action) => (
                          <option key={action} value={action}>
                            {action}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <footer>
                    <button
                      type="button"
                      className="is-clear"
                      onClick={() => {
                        setDraft(EMPTY_FILTERS);
                        setFilters(EMPTY_FILTERS);
                        setPage(1);
                      }}
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      className="is-apply"
                      onClick={() => {
                        setFilters(draft);
                        setPage(1);
                        setFilterOpen(false);
                      }}
                    >
                      Apply
                    </button>
                  </footer>
                </section>
              )}
            </div>
          </div>
        </header>

        <div className="activity-table-wrap">
          <table className="activity-table">
            <thead>
              <tr>
                <th scope="col">Date &amp; Time</th>
                <th scope="col">Performed By</th>
                <th scope="col">Action</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{formatTimestamp(record.timestamp)}</td>
                  <td>
                    <span className="activity-user">
                      <strong>{record.userName}</strong>
                      <small>{record.userId}</small>
                    </span>
                  </td>
                  <td>{record.action}</td>
                  <td>
                    <span
                      className={`activity-status activity-status--${record.status.toLowerCase()}`}
                    >
                      <i aria-hidden="true" />
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && (
            <p className="activity-empty">
              No activity records match your search or filters.
            </p>
          )}
        </div>

        <footer className="activity-card__footer">
          <p>
            Showing {first}-{last} of {filtered.length} records
          </p>
          <PaginationControls
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </footer>
      </section>
    </div>
  );
}
