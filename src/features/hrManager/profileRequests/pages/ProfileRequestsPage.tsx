import { useMemo, useState } from "react";
import { CalendarIcon, CheckIcon, ClockIcon, CloseIcon } from "@/assets/icons";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import {
  PROFILE_REQUEST_STATUSES,
  PROFILE_REQUEST_TYPES,
  decideProfileRequest,
  listProfileRequests,
  type ProfileRequest,
  type ProfileRequestStatus,
} from "../data/profileRequests.data";
import "@/features/requests/pages/RequestsPage.css";
import "@/features/teamLead/pages/TeamRequestsPage.css";
import "./ProfileRequests.css";

const PAGE_SIZE = 10;

interface Filters {
  requestType: string;
  status: string;
  startDate: string;
  endDate: string;
}

const EMPTY_FILTERS: Filters = { requestType: "", status: "", startDate: "", endDate: "" };

type SortKey = "employeeName" | "workEmail" | "requestType" | "submittedOn";

export function formatRequestDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** HR Manager: Configurations > Profile Update Requests (list). */
export function ProfileRequestsPage({
  onBack,
  onOpen,
  readOnly = false,
}: {
  onBack: () => void;
  onOpen: (requestId: string) => void;
  readOnly?: boolean;
}) {
  const [requests, setRequests] = useState<ProfileRequest[]>(listProfileRequests);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);

  const counts = useMemo(
    () => ({
      all: requests.length,
      Pending: requests.filter((r) => r.status === "Pending").length,
      Approved: requests.filter((r) => r.status === "Approved").length,
      Rejected: requests.filter((r) => r.status === "Rejected").length,
    }),
    [requests],
  );

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const rows = requests.filter((r) => {
      if (
        term &&
        ![r.employeeName, r.employeeId, r.workEmail, r.requestType].some((f) =>
          f.toLowerCase().includes(term),
        )
      ) {
        return false;
      }
      if (filters.requestType && r.requestType !== filters.requestType) return false;
      if (filters.status && r.status !== filters.status) return false;
      if (filters.startDate && r.submittedOn < filters.startDate) return false;
      if (filters.endDate && r.submittedOn > filters.endDate) return false;
      return true;
    });
    if (sort) {
      rows.sort((a, b) => a[sort.key].localeCompare(b[sort.key]) * sort.dir);
    }
    return rows;
  }, [requests, searchTerm, filters, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const first = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const last = Math.min(currentPage * PAGE_SIZE, filtered.length);

  function decide(id: string, status: Exclude<ProfileRequestStatus, "Pending">) {
    decideProfileRequest(id, status);
    setRequests(listProfileRequests());
  }

  function toggleSort(key: SortKey) {
    setSort((current) =>
      current?.key === key ? { key, dir: current.dir === 1 ? -1 : 1 } : { key, dir: 1 },
    );
  }

  function filterByStatus(status: string) {
    setFilters((current) => ({ ...current, status }));
    setPage(1);
  }

  // Same order and colours as the Leave / Permission summary cards.
  const stats = [
    { label: "Total Requests", value: counts.all, note: "Employee profile changes", tone: "total", status: "", icon: <CalendarIcon /> },
    { label: "Approved", value: counts.Approved, note: "Approved requests", tone: "approved", status: "Approved", icon: <CheckIcon /> },
    { label: "Rejected", value: counts.Rejected, note: "Rejected requests", tone: "rejected", status: "Rejected", icon: <CloseIcon /> },
    { label: "Pending", value: counts.Pending, note: "Awaiting approval", tone: "pending", status: "Pending", icon: <ClockIcon /> },
  ] as const;

  const columns: { key: SortKey; label: string }[] = [
    { key: "employeeName", label: "Employee" },
    { key: "workEmail", label: "Work Email" },
    { key: "requestType", label: "Request Type" },
    { key: "submittedOn", label: "Submitted On" },
  ];

  return (
    <div className="requests-page">
      <header className="requests-page__heading">
        <div className="requests-page__title">
          <PageBackButton onClick={onBack} />
          <div>
            <h1>Profile Update Requests</h1>
            <p>Review and manage employee profile changes</p>
          </div>
        </div>
      </header>

      <section className="team-requests">
        <div className="team-request-summary-grid" aria-label="Request summary">
          {stats.map((stat) => (
            <button
              type="button"
              key={stat.label}
              className="team-request-summary-card pur-summary-card card"
              aria-pressed={filters.status === stat.status}
              onClick={() => filterByStatus(stat.status)}
            >
              <span
                className={`request-summary-card__icon team-request-summary-card__icon--${stat.tone}`}
                aria-hidden="true"
              >
                {stat.icon}
              </span>
              <div>
                <h2>{stat.label}</h2>
                <p>{stat.note}</p>
              </div>
              <strong className={`team-request-summary-card__${stat.tone}`}>{stat.value}</strong>
            </button>
          ))}
        </div>

        <section className="requests-panel card" aria-label="Employee Profile Requests">
          <div className="requests-panel__heading">
            <div>
              <h2>Employee Profile Requests</h2>
              <p>Review employee-submitted profile changes and approval progress</p>
            </div>
            <div className="requests-panel__tools">
              <label className="requests-search">
                <span className="sr-only">Search requests</span>
                <span className="requests-search__icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                    <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  type="search"
                  placeholder="Search by employee name, id or request type"
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value);
                    setPage(1);
                  }}
                />
              </label>
              <button
                type="button"
                className="requests-filter-btn"
                aria-label="Filter requests"
                title="Filter"
                aria-expanded={filterOpen}
                onClick={() => {
                  if (!filterOpen) setDraft(filters);
                  setFilterOpen((open) => !open);
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 5h16M7 12h10M10 19h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="requests-empty" role="status">
              <h3>No requests match these filters</h3>
              <p>Try changing the search text or filters.</p>
            </div>
          ) : (
            <div className="requests-table-wrap">
              <table className="requests-table team-requests-table pur-requests-table">
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <SortableTableHeader
                        key={column.key}
                        label={column.label}
                        direction={
                          sort?.key === column.key
                            ? sort.dir === 1 ? "ascending" : "descending"
                            : null
                        }
                        onSort={() => toggleSort(column.key)}
                      />
                    ))}
                    <th>Approval</th>
                    {!readOnly && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((request) => (
                    <tr
                      key={request.id}
                      className="requests-table__row team-requests-table__row"
                      tabIndex={0}
                      onClick={() => onOpen(request.id)}
                      onKeyDown={(event) => {
                        if (event.target === event.currentTarget && event.key === "Enter") {
                          onOpen(request.id);
                        }
                      }}
                    >
                      <td className="team-requests-table__employee">
                        <strong>{request.employeeName}</strong>
                        <small>{request.employeeId}</small>
                      </td>
                      <td className="requests-table__description" title={request.workEmail}>
                        {request.workEmail}
                      </td>
                      <td className="requests-table__title">{request.requestType}</td>
                      <td>{formatRequestDate(request.submittedOn)}</td>
                      <td>
                        <span className={`request-status request-status--${request.status.toLowerCase()}`}>
                          {request.status}
                        </span>
                      </td>
                      {!readOnly && (
                        <td>
                          <div className="request-action-icons">
                            {(["Approved", "Rejected"] as const).map((decision) => {
                              const approve = decision === "Approved";
                              const verb = approve ? "Approve" : "Reject";
                              return (
                                <button
                                  key={decision}
                                  type="button"
                                  className={`team-request-decision team-request-decision--${verb.toLowerCase()}`}
                                  aria-label={`${verb} ${request.employeeName}'s ${request.requestType} request`}
                                  title={verb}
                                  disabled={request.status !== "Pending"}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    decide(request.id, decision);
                                  }}
                                >
                                  {approve ? <CheckIcon /> : <CloseIcon />}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="requests-pagination">
            <span>
              Showing {first}–{last} of {filtered.length} requests
            </span>
            <PaginationControls page={currentPage} pageCount={pageCount} onPageChange={setPage} />
          </div>

          {filterOpen && (
            <aside className="request-filter-drawer" role="dialog" aria-label="Filter requests">
              <div className="request-filter-drawer__head">
                <h2>Filter</h2>
                <button type="button" aria-label="Close filter" onClick={() => setFilterOpen(false)}>
                  ×
                </button>
              </div>
              <div className="request-filter-drawer__grid">
                <label>
                  <span>Start Date</span>
                  <DateFilterInput
                    ariaLabel="Start date"
                    value={draft.startDate}
                    onChange={(value) => setDraft({ ...draft, startDate: value })}
                  />
                </label>
                <label>
                  <span>End Date</span>
                  <DateFilterInput
                    ariaLabel="End date"
                    value={draft.endDate}
                    onChange={(value) => setDraft({ ...draft, endDate: value })}
                  />
                </label>
                <label>
                  <span>Request Type</span>
                  <select
                    value={draft.requestType}
                    onChange={(e) => setDraft({ ...draft, requestType: e.target.value })}
                  >
                    <option value="">Select</option>
                    {PROFILE_REQUEST_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Approval</span>
                  <select
                    value={draft.status}
                    onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                  >
                    <option value="">Select</option>
                    {PROFILE_REQUEST_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="request-filter-drawer__actions">
                <button
                  type="button"
                  className="btn-secondary"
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
                  className="btn-primary"
                  onClick={() => {
                    setFilters(draft);
                    setPage(1);
                    setFilterOpen(false);
                  }}
                >
                  Apply Filter
                </button>
              </div>
            </aside>
          )}
        </section>
      </section>
    </div>
  );
}
