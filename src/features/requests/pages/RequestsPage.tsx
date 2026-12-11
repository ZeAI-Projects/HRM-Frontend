import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  EditIcon,
  PlusIcon,
  SunIcon,
  TrashIcon,
} from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { requestService } from "@/features/requests/services/requestService";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";
import { PERMISSION_SUMMARY } from "@/features/requests/mockData";
import { filterPermissionRequests } from "@/features/requests/permissionGridUtils";
import "./RequestsPage.css";

interface RequestsPageProps {
  kind: RequestKind;
}

const PAGE_SIZE = 10;

const KIND_DETAILS: Record<
  RequestKind,
  {
    title: string;
    description: string;
    listTitle: string;
    requestRoute: string;
  }
> = {
  leave: {
    title: "Leaves",
    description: "Track your leave balance and manage requests",
    listTitle: "My Leave Requests",
    requestRoute: ROUTES.LEAVES_REQUEST,
  },
  permission: {
    title: "Permissions",
    description: "Track your permission balance and manage requests",
    listTitle: "My Permission Requests",
    requestRoute: ROUTES.PERMISSIONS_REQUEST,
  },
  wfh: {
    title: "Work From Home",
    description: "Track your Work From home taken and manage requests.",
    listTitle: "WFH Requests",
    requestRoute: ROUTES.WFH_REQUEST,
  },
};

const LEAVE_BALANCES = [
  { name: "Casual Leave", tone: "casual", total: 5, used: 2, available: 3 },
  { name: "Sick Leave", tone: "sick", total: 3, used: 1, available: 2 },
];

function getRequestPaginationItems(
  page: number,
  pageCount: number,
): Array<number | "ellipsis"> {
  if (pageCount <= 5)
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, "ellipsis", pageCount - 1, pageCount];
  if (page >= pageCount - 2)
    return [1, 2, "ellipsis", pageCount - 2, pageCount - 1, pageCount];
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", pageCount];
}

function formatDate(date: string): string {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function ApprovalPill({ state }: { state: ApprovalState }) {
  const className = state.toLowerCase().replace(" ", "-");
  return (
    <span className={`request-status request-status--${className}`}>
      {state}
    </span>
  );
}

export function RequestsPage({ kind }: RequestsPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [lopFilter, setLopFilter] = useState("all");
  const [teamLeadFilter, setTeamLeadFilter] = useState("all");
  const [hrFilter, setHrFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState(
    kind === "wfh" ? "2026-11-01" : "",
  );
  const [endDateFilter, setEndDateFilter] = useState(
    kind === "wfh" ? "2026-11-08" : "",
  );
  const [appliedTypeFilter, setAppliedTypeFilter] = useState("all");
  const [appliedLopFilter, setAppliedLopFilter] = useState("all");
  const [appliedTeamLeadFilter, setAppliedTeamLeadFilter] = useState("all");
  const [appliedHrFilter, setAppliedHrFilter] = useState("all");
  const [appliedStartDateFilter, setAppliedStartDateFilter] = useState("");
  const [appliedEndDateFilter, setAppliedEndDateFilter] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [deleteRequest, setDeleteRequest] = useState<EmployeeRequest | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const details = KIND_DETAILS[kind];

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRequests(
        (await requestService.getRequests()).filter(
          (request) => request.kind === kind,
        ),
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load requests.",
      );
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests, location.key]);

  function openRequestDetails(request: EmployeeRequest) {
    const route =
      kind === "leave"
        ? ROUTES.LEAVES
        : kind === "permission"
          ? ROUTES.PERMISSIONS
          : ROUTES.WFH;
    navigate(`${route}/${encodeURIComponent(request.id)}`, {
      state: { backgroundLocation: location },
    });
  }

  const filteredRequests = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    if (kind === "permission") {
      return filterPermissionRequests(
        requests,
        search,
        appliedStartDateFilter,
        appliedEndDateFilter,
        appliedTeamLeadFilter,
        appliedHrFilter,
      );
    }
    return requests.filter((request) => {
      const matchesSearch =
        !normalizedSearch ||
        `${request.title} ${request.description} ${request.projectName}`
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesType =
        appliedTypeFilter === "all" ||
        request.leaveType?.toLowerCase() === appliedTypeFilter.toLowerCase();
      const matchesLop =
        appliedLopFilter === "all" ||
        (appliedLopFilter === "yes" && request.leaveType === "LOP") ||
        (appliedLopFilter === "no" && request.leaveType !== "LOP");
      const matchesTeamLead =
        appliedTeamLeadFilter === "all" ||
        request.teamLeadApproval === appliedTeamLeadFilter;
      const matchesHr =
        appliedHrFilter === "all" || request.hrApproval === appliedHrFilter;
      const matchesStartDate =
        !appliedStartDateFilter || request.startDate >= appliedStartDateFilter;
      const matchesEndDate =
        !appliedEndDateFilter || request.startDate <= appliedEndDateFilter;
      return (
        matchesSearch &&
        matchesType &&
        matchesLop &&
        matchesTeamLead &&
        matchesHr &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [
    kind,
    requests,
    search,
    appliedTypeFilter,
    appliedLopFilter,
    appliedTeamLeadFilter,
    appliedHrFilter,
    appliedStartDateFilter,
    appliedEndDateFilter,
  ]);

  const pageCount = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE));
  const visibleRequests = filteredRequests.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  function clearFilters() {
    if (kind === "wfh") {
      setTypeFilter("all");
      setLopFilter("all");
      setTeamLeadFilter("all");
      setHrFilter("all");
      setStartDateFilter("");
      setEndDateFilter("");
      setPage(1);
      return;
    }
    setTypeFilter("all");
    setLopFilter("all");
    setTeamLeadFilter("all");
    setHrFilter("all");
    setStartDateFilter("");
    setEndDateFilter("");
    setAppliedTypeFilter("all");
    setAppliedLopFilter("all");
    setAppliedTeamLeadFilter("all");
    setAppliedHrFilter("all");
    setAppliedStartDateFilter("");
    setAppliedEndDateFilter("");
    setPage(1);
  }

  function applyFilters() {
    setAppliedTypeFilter(typeFilter);
    setAppliedLopFilter(lopFilter);
    setAppliedTeamLeadFilter(teamLeadFilter);
    setAppliedHrFilter(hrFilter);
    setAppliedStartDateFilter(startDateFilter);
    setAppliedEndDateFilter(endDateFilter);
    setPage(1);
    setFilterOpen(false);
  }

  function openFilters() {
    setStartDateFilter(
      kind === "wfh" && !appliedStartDateFilter
        ? "2026-11-01"
        : appliedStartDateFilter,
    );
    setEndDateFilter(
      kind === "wfh" && !appliedEndDateFilter
        ? "2026-11-08"
        : appliedEndDateFilter,
    );
    setTeamLeadFilter(appliedTeamLeadFilter);
    setHrFilter(appliedHrFilter);
    setFilterOpen(true);
  }

  return (
    <div className={`requests-page requests-page--${kind}`}>
      <header className="requests-page__heading">
        <div className="requests-page__title">
          {kind === "leave" && (
            <button
              type="button"
              className="requests-page__back"
              onClick={() => navigate(ROUTES.DASHBOARD)}
              aria-label="Back to Dashboard"
            >
              <ArrowLeftIcon />
            </button>
          )}
          <div>
            <h1>{details.title}</h1>
            <p>{details.description}</p>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate(details.requestRoute)}
        >
          <PlusIcon />
          {kind === "leave"
            ? "Request Leave"
            : kind === "permission"
              ? "Request Permission"
              : "Request WFH"}
        </button>
      </header>

      {kind === "leave" ? (
        <section className="request-balances" aria-label="Leave balance">
          {LEAVE_BALANCES.map((balance) => (
            <article
              className={`request-balance request-balance--${balance.tone} card`}
              key={balance.name}
            >
              <div className="request-balance__top">
                <span className="request-balance__icon" aria-hidden="true">
                  {balance.tone === "sick" ? <SunIcon /> : <CalendarIcon />}
                </span>
                <div>
                  <h2>{balance.name}</h2>
                  <p>2026 leave entitlement</p>
                </div>
                <strong>
                  {balance.available}
                  <span>days available</span>
                </strong>
              </div>
              <div className="request-balance__usage">
                {balance.total} days total / {balance.used} used
              </div>
              <div className="request-balance__track">
                <div
                  className="request-balance__fill"
                  style={{ width: `${(balance.used / balance.total) * 100}%` }}
                />
              </div>
              <div className="request-balance__meta">
                {balance.used} of {balance.total} days used
              </div>
            </article>
          ))}
        </section>
      ) : kind === "permission" ? (
        <section
          className="request-summary-grid permission-summary-grid"
          aria-label={`${details.title} balance summary`}
        >
          <article className="permission-summary-card card">
            <span className="request-summary-card__icon" aria-hidden="true">
              <ClockIcon />
            </span>
            <div className="permission-summary-card__body">
              <h2>Available Permission Hours</h2>
              <p>{PERMISSION_SUMMARY.availableDescription}</p>
              <div className="permission-summary-card__track">
                <span
                  className="permission-summary-card__fill"
                  style={{
                    width: `${(PERMISSION_SUMMARY.available / (PERMISSION_SUMMARY.available + PERMISSION_SUMMARY.used)) * 100}%`,
                  }}
                />
              </div>
              <div className="permission-summary-card__meta">
                <span>{PERMISSION_SUMMARY.availableMetaLeft}</span>
                <span>{PERMISSION_SUMMARY.availableMetaRight}</span>
              </div>
            </div>
            <strong>
              {PERMISSION_SUMMARY.available}
              <span>hours available</span>
            </strong>
          </article>
          <article className="permission-summary-card permission-summary-card--used card">
            <span className="request-summary-card__icon" aria-hidden="true">
              <CalendarIcon />
            </span>
            <div className="permission-summary-card__body">
              <h2>Permission Used</h2>
              <p>{PERMISSION_SUMMARY.usedDescription}</p>
              <div className="permission-summary-card__track">
                <span
                  className="permission-summary-card__fill"
                  style={{
                    width: `${(PERMISSION_SUMMARY.used / (PERMISSION_SUMMARY.available + PERMISSION_SUMMARY.used)) * 100}%`,
                  }}
                />
              </div>
              <div className="permission-summary-card__meta">
                <span>{PERMISSION_SUMMARY.usedMetaLeft}</span>
                <span>{PERMISSION_SUMMARY.usedMetaRight}</span>
              </div>
            </div>
            <strong>
              {PERMISSION_SUMMARY.used}
              <span>hours used</span>
            </strong>
          </article>
        </section>
      ) : null}

      <section className="requests-panel card" aria-label={details.listTitle}>
        <div className="requests-panel__heading">
          <div>
            <h2>{details.listTitle}</h2>
            <p>
              {kind === "permission"
                ? "10 requests per page. Track my permission requests and approval status"
                : "Track your requests and approval status"}
            </p>
            {kind === "leave" && (
              <div className="lop-marker">
                <span aria-hidden="true" />
                Loss of pay
              </div>
            )}
          </div>
          <div className="requests-panel__tools">
            <label className="requests-search">
              <span className="sr-only">Search requests</span>
              <span className="requests-search__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle
                    cx="11"
                    cy="11"
                    r="7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="m16.5 16.5 4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={
                  kind === "leave"
                    ? "Search by leave title or description"
                    : kind === "permission"
                      ? "Search by Permission Title or Description"
                      : "Search by WFH title or description"
                }
              />
            </label>
            <button
              type="button"
              className="requests-filter-btn"
              onClick={openFilters}
              aria-label="Filter requests"
              title="Filter"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 5h16M7 12h10M10 19h4"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card loading-state" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading {details.title.toLowerCase()} requests...</p>
          </div>
        ) : error ? (
          <StatusBanner
            tone="error"
            message={error}
            actionLabel="Retry"
            onAction={() => void loadRequests()}
          />
        ) : filteredRequests.length === 0 ? (
          <div className="requests-empty" role="status">
            <span className="requests-empty__icon" aria-hidden="true">
              <CalendarIcon />
            </span>
            <h3>
              {requests.length
                ? "No requests match these filters"
                : "No requests yet"}
            </h3>
            <p>
              {requests.length
                ? "Try changing the search text or filters."
                : "Submit a request to see its status and approval progress here."}
            </p>
            {!requests.length && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate(details.requestRoute)}
              >
                <PlusIcon />
                Create a request
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="requests-table-wrap">
              <table className="requests-table">
                <thead>
                  <tr>
                    <th>
                      {kind === "wfh"
                        ? "WFH Title"
                        : kind === "permission"
                          ? "Permission Title"
                          : "Leave Title"}
                    </th>
                    <th>Description</th>
                    {kind === "leave" && <th>Leave Type</th>}
                    {kind === "leave" ? (
                      <>
                        <th>Leave From</th>
                        <th>Leave To</th>
                      </>
                    ) : kind === "wfh" ? (
                      <>
                        <th>Start Date</th>
                        <th>End Date</th>
                      </>
                    ) : (
                      <th>{kind === "permission" ? "Date" : "Dates"}</th>
                    )}
                    {kind === "permission" ? (
                      <>
                        <th>Time From</th>
                        <th>Time To</th>
                        <th>Duration</th>
                        <th>TL Approval</th>
                        <th>Action</th>
                      </>
                    ) : (
                      <>
                        <th>TL Approval</th>
                        <th>HR Approval</th>
                        <th>Action</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibleRequests.map((request) => (
                    <tr
                      key={request.id}
                      className="requests-table__row"
                      role="link"
                      tabIndex={0}
                      aria-label={`View ${request.title} details`}
                      onClick={(event) => {
                        if (
                          (event.target as HTMLElement).closest(
                            "button, a, input, select",
                          )
                        ) {
                          return;
                        }
                        openRequestDetails(request);
                      }}
                      onKeyDown={(event) => {
                        if (
                          event.target === event.currentTarget &&
                          (event.key === "Enter" || event.key === " ")
                        ) {
                          event.preventDefault();
                          openRequestDetails(request);
                        }
                      }}
                    >
                      <td className="requests-table__title">
                        {kind === "leave" && (
                          <span
                            className={`requests-table__lop-dot ${
                              ["leave-1", "leave-5", "leave-9"].includes(
                                request.id,
                              )
                                ? "requests-table__lop-dot--active"
                                : ""
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        {request.title}
                      </td>
                      <td className="requests-table__description">
                        {request.description}
                      </td>
                      {kind === "leave" && (
                        <td>
                          {request.leaveType === "LOP" ? (
                            <span className="lop-status">LOP</span>
                          ) : (
                            (request.leaveType ?? "—")
                          )}
                        </td>
                      )}
                      {kind === "leave" ? (
                        <>
                          <td>{formatDate(request.startDate)}</td>
                          <td>{formatDate(request.endDate)}</td>
                        </>
                      ) : kind === "wfh" ? (
                        <>
                          <td>{formatDate(request.startDate)}</td>
                          <td>{formatDate(request.endDate)}</td>
                        </>
                      ) : (
                        <td>
                          {kind === "permission" ? (
                            <span>{formatDate(request.startDate)}</span>
                          ) : (
                            <>
                              <span>{formatDate(request.startDate)}</span>
                              <small>
                                {request.endDate === request.startDate
                                  ? "Single day"
                                  : `to ${formatDate(request.endDate)}`}
                              </small>
                            </>
                          )}
                        </td>
                      )}
                      {kind === "permission" && (
                        <>
                          <td>{request.startTime}</td>
                          <td>{request.endTime}</td>
                          <td>{request.hours ?? "—"} h</td>
                          <td>
                            <ApprovalPill state={request.teamLeadApproval} />
                          </td>
                          <td>
                            <div className="request-action-icons">
                              <button
                                type="button"
                                className="request-action-icon request-action-icon--edit"
                                disabled={
                                  request.teamLeadApproval === "Approved" ||
                                  request.hrApproval === "Approved"
                                }
                                onClick={() =>
                                  navigate(
                                    `/permissions/${encodeURIComponent(request.id)}`,
                                  )
                                }
                                aria-label={`Edit ${request.title}`}
                              >
                                <EditIcon />
                              </button>
                              <button
                                type="button"
                                className="request-action-icon request-action-icon--delete"
                                disabled={
                                  request.teamLeadApproval === "Approved" ||
                                  request.hrApproval === "Approved"
                                }
                                onClick={() => setDeleteRequest(request)}
                                aria-label={`Delete ${request.title}`}
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                      {kind !== "permission" && (
                        <td>
                          <ApprovalPill state={request.teamLeadApproval} />
                        </td>
                      )}
                      {kind !== "permission" && (
                        <td>
                          <ApprovalPill state={request.hrApproval} />
                        </td>
                      )}
                      {kind !== "permission" && (
                        <td>
                          <div className="request-action-icons">
                            <button
                              type="button"
                              className="request-action-icon request-action-icon--edit"
                              disabled={
                                request.teamLeadApproval === "Approved" ||
                                request.hrApproval === "Approved"
                              }
                              onClick={() => {
                                if (kind === "leave")
                                  navigate(ROUTES.LEAVES_REQUEST);
                                else if (kind === "wfh")
                                    navigate(ROUTES.WFH_REQUEST, {
                                      state: { request },
                                    });
                              }}
                              aria-label={`Edit ${request.title}`}
                            >
                              <EditIcon />
                            </button>
                            <button
                              type="button"
                              className="request-action-icon request-action-icon--delete"
                              disabled={
                                request.teamLeadApproval === "Approved" ||
                                request.hrApproval === "Approved"
                              }
                              onClick={() => setDeleteRequest(request)}
                              aria-label={`Delete ${request.title}`}
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="requests-pagination">
              <span>
                {kind === "leave" ? "Showing " : "Showing "}
                {Math.min((page - 1) * PAGE_SIZE + 1, filteredRequests.length)}–
                {Math.min(page * PAGE_SIZE, filteredRequests.length)} of{" "}
                {filteredRequests.length}
                {kind === "leave" ? " requests" : ""}
              </span>
              <div>
                <button
                  type="button"
                  className="btn-secondary pagination-edge"
                  disabled={page === 1}
                  onClick={() => setPage(1)}
                  aria-label="First page"
                >
                  «
                </button>
                <button
                  type="button"
                  className="btn-secondary pagination-edge"
                  disabled={page === 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  aria-label="Previous page"
                >
                  ‹
                </button>
                {getRequestPaginationItems(page, pageCount).map(
                  (item, index) =>
                    item === "ellipsis" ? (
                      <span
                        className="pagination-ellipsis"
                        key={`ellipsis-${index}`}
                      >
                        …
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={`btn-secondary pagination-number ${item === page ? "is-active" : ""}`}
                        key={item}
                        onClick={() => setPage(item)}
                        aria-current={item === page ? "page" : undefined}
                      >
                        {item}
                      </button>
                    ),
                )}
                <button
                  type="button"
                  className="btn-secondary pagination-edge"
                  disabled={page === pageCount}
                  onClick={() =>
                    setPage((current) => Math.min(pageCount, current + 1))
                  }
                  aria-label="Next page"
                >
                  ›
                </button>
                <button
                  type="button"
                  className="btn-secondary pagination-edge"
                  disabled={page === pageCount}
                  onClick={() => setPage(pageCount)}
                  aria-label="Last page"
                >
                  »
                </button>
              </div>
            </div>
          </>
        )}
        {filterOpen && (
          <aside
            className="request-filter-drawer"
            role="dialog"
            aria-label="Filter requests"
          >
            <div className="request-filter-drawer__head">
              <h2>Filter</h2>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filter"
              >
                ×
              </button>
            </div>
            <div className="request-filter-drawer__grid">
              <label>
                <span>
                  {kind === "leave"
                    ? "Leave From"
                    : kind === "permission"
                      ? "From Date"
                      : "Start Date"}
                </span>
                <input
                  type="date"
                  value={startDateFilter}
                  onChange={(event) => setStartDateFilter(event.target.value)}
                />
              </label>
              <label>
                <span>
                  {kind === "leave"
                    ? "Leave To"
                    : kind === "permission"
                      ? "To Date"
                      : "End Date"}
                </span>
                <input
                  type="date"
                  value={endDateFilter}
                  onChange={(event) => setEndDateFilter(event.target.value)}
                />
              </label>
              {kind === "leave" && (
                <>
                  <label>
                    <span>Leave Type</span>
                    <select
                      value={typeFilter}
                      onChange={(event) => setTypeFilter(event.target.value)}
                    >
                      <option value="all">Select</option>
                      <option value="Casual">Casual</option>
                      <option value="Sick">Sick</option>
                      <option value="Earned">Earned</option>
                      <option value="Marriage">Marriage</option>
                      <option value="Paternity">Paternity</option>
                      <option value="Maternity">Maternity</option>
                    </select>
                  </label>
                  <label>
                    <span>LOP</span>
                    <select
                      value={lopFilter}
                      onChange={(event) => setLopFilter(event.target.value)}
                    >
                      <option value="all">Select</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </label>
                </>
              )}
              {kind !== "permission" && (
                <label>
                  <span>TL Approval</span>
                  <select
                    value={teamLeadFilter}
                    onChange={(event) => setTeamLeadFilter(event.target.value)}
                  >
                    <option value="all">Select</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Not sent">Not sent</option>
                  </select>
                </label>
              )}
              {(kind === "leave" || kind === "wfh") && (
                <label>
                  <span>HR Approval</span>
                  <select
                    value={hrFilter}
                    onChange={(event) => setHrFilter(event.target.value)}
                  >
                    <option value="all">Select</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Not sent">Not sent</option>
                  </select>
                </label>
              )}
            </div>
            <div className="request-filter-drawer__actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={clearFilters}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={applyFilters}
              >
                {kind === "wfh" ? "Apply" : "Apply Filter"}
              </button>
            </div>
          </aside>
        )}
      </section>

      {deleteRequest && (
        <div className="request-modal-backdrop">
          <section
            className="request-modal card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-request-title"
          >
            <span
              className="request-modal__icon request-modal__icon--confirm"
              aria-hidden="true"
            >
              !
            </span>
            <h2 id="delete-request-title">Delete request?</h2>
            <p>Are you sure you want to delete this request?</p>
            <div className="request-modal__actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeleteRequest(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger-soft"
                onClick={async () => {
                  try {
                    await requestService.deleteRequest(deleteRequest.id);
                    await loadRequests();
                  } finally {
                    setDeleteRequest(null);
                  }
                }}
              >
                Delete
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
