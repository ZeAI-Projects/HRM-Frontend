import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  SunIcon,
} from "@/assets/icons";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import {
  canHrReviewRequest,
  isSingleStageRequest,
} from "@/features/requests/approvalUtils";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";
import { formatRequestTime } from "@/features/requests/utils/formatRequestTime";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { teamRequestService } from "@/features/teamLead/services/teamRequestService";
import {
  hasHrManagerViewAccess,
  isSuperAdmin,
} from "@/features/authentication/roles";
import "@/features/teamLead/styles/teamLead.css";
import "./TeamRequestsPage.css";

const PAGE_SIZE = 10;

type TeamSortKey =
  | "employeeName"
  | "title"
  | "description"
  | "leaveType"
  | "startDate"
  | "endDate"
  | "startTime"
  | "endTime"
  | "hours"
  | "teamLeadApproval"
  | "hrApproval";

interface TeamSort {
  key: TeamSortKey;
  direction: "ascending" | "descending";
}

interface TeamRequestsPageProps {
  kind: RequestKind;
  mode?: "team-lead" | "hr";
  /**
   * HR/Super Admin only:
   * - "employee": employee requests (TL then HR flow)
   * - "team-lead": Team Lead (and HR Executive for HR Manager's HR/TL tab) requests
   * - "hr": HR Executive & HR Manager requests (Super Admin HR tab)
   */
  audience?: "employee" | "team-lead" | "hr";
}

const STATUS_OPTIONS: ApprovalState[] = [
  "Pending",
  "Approved",
  "Rejected",
  "Not sent",
];

const TEAM_PAGE_DETAILS: Record<
  RequestKind,
  { title: string; subtitle: string; searchPlaceholder: string }
> = {
  leave: {
    title: "Leave Requests",
    subtitle: "10 requests per page · Review leave dates and approval progress",
    searchPlaceholder:
      "Search by employee name, id, leave title or description",
  },
  permission: {
    title: "Permission Requests",
    subtitle:
      "10 requests per page · Review submitted permission requests and approval progress",
    searchPlaceholder: "Search by employee name, id and description",
  },
  wfh: {
    title: "WFH Requests",
    subtitle:
      "10 requests per page · Review submitted WFH requests and approval progress",
    searchPlaceholder: "Search by employee name, id and description",
  },
};

function formatDate(date: string): string {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getSortValue(
  request: EmployeeRequest,
  key: TeamSortKey,
): string | number {
  switch (key) {
    case "employeeName":
      return request.employeeName;
    case "title":
      return request.title;
    case "description":
      return request.description;
    case "leaveType":
      return request.leaveType ?? "";
    case "startDate":
      return request.startDate;
    case "endDate":
      return request.endDate;
    case "startTime":
      return request.startTime ?? "";
    case "endTime":
      return request.endTime ?? "";
    case "hours":
      return request.hours ?? 0;
    case "teamLeadApproval":
      return request.teamLeadApproval;
    case "hrApproval":
      return request.hrApproval;
  }
}

function StatusPill({ state }: { state: ApprovalState }) {
  const className = state.toLowerCase().replace(" ", "-");
  return (
    <span className={`request-status request-status--${className}`}>
      {state}
    </span>
  );
}

function DecisionActions({
  request,
  mode,
  disabled,
  onDecision,
}: {
  request: EmployeeRequest;
  mode: "team-lead" | "hr";
  disabled: boolean;
  onDecision: (
    request: EmployeeRequest,
    decision: "Approved" | "Rejected",
  ) => void;
}) {
  const pending =
    mode === "hr"
      ? canHrReviewRequest(request)
      : request.teamLeadApproval === "Pending";
  return (
    <div className="request-action-icons">
      <button
        type="button"
        className="team-request-decision team-request-decision--approve"
        aria-label={`Approve ${request.title}`}
        title="Approve"
        disabled={!pending || disabled}
        onClick={(event) => {
          event.stopPropagation();
          onDecision(request, "Approved");
        }}
      >
        <CheckIcon />
      </button>
      <button
        type="button"
        className="team-request-decision team-request-decision--reject"
        aria-label={`Reject ${request.title}`}
        title="Reject"
        disabled={!pending || disabled}
        onClick={(event) => {
          event.stopPropagation();
          onDecision(request, "Rejected");
        }}
      >
        <CloseIcon />
      </button>
    </div>
  );
}

export function TeamRequestSummaryCards({
  kind,
  groupLabel,
  hrDriven,
  total,
  approved,
  rejected,
  pending,
}: {
  kind: RequestKind;
  groupLabel: string;
  hrDriven: boolean;
  total: number;
  approved: number;
  rejected: number;
  pending: number;
}) {
  return (
    <div
      className="team-request-summary-grid"
      aria-label={`${groupLabel} request status`}
    >
      <article className="team-request-summary-card card">
        <span
          className="request-summary-card__icon team-request-summary-card__icon--total"
          aria-hidden="true"
        >
          <CalendarIcon />
        </span>
        <div>
          <h2>Total Requests</h2>
          <p>
            {groupLabel} {kind === "wfh" ? "WFH" : kind} requests
          </p>
        </div>
        <strong className="team-request-summary-card__total">{total}</strong>
      </article>
      <article className="team-request-summary-card card">
        <span
          className="request-summary-card__icon team-request-summary-card__icon--approved"
          aria-hidden="true"
        >
          <CheckIcon />
        </span>
        <div>
          <h2>Approved</h2>
          <p>{hrDriven ? "Approved requests" : "Approved by TL"}</p>
        </div>
        <strong className="team-request-summary-card__approved">
          {approved}
        </strong>
      </article>
      <article className="team-request-summary-card card">
        <span
          className="request-summary-card__icon team-request-summary-card__icon--rejected"
          aria-hidden="true"
        >
          <CloseIcon />
        </span>
        <div>
          <h2>Rejected</h2>
          <p>{hrDriven ? "Rejected requests" : "Rejected by TL"}</p>
        </div>
        <strong className="team-request-summary-card__rejected">
          {rejected}
        </strong>
      </article>
      <article className="team-request-summary-card card">
        <span
          className="request-summary-card__icon team-request-summary-card__icon--pending"
          aria-hidden="true"
        >
          <ClockIcon />
        </span>
        <div>
          <h2>Pending</h2>
          <p>{hrDriven ? "Awaiting approval" : "Awaiting for TL action"}</p>
        </div>
        <strong className="team-request-summary-card__pending">
          {pending}
        </strong>
      </article>
    </div>
  );
}

export function TeamRequestsPage({
  kind,
  mode = "team-lead",
  audience = "employee",
}: TeamRequestsPageProps) {
  const isHrMode = mode === "hr";
  const currentUser = useCurrentUser();
  const isHrManager = hasHrManagerViewAccess(currentUser.demoRole);
  const isAdminReadOnly = isSuperAdmin(currentUser.demoRole);
  const isHrAudience = isHrMode && audience === "hr";
  const isTlAudience = isHrMode && audience === "team-lead";
  const isSingleReviewAudience = isHrAudience || isTlAudience;
  // Plain "Approval" only when there is no TL Approval column.
  const hrLabel = isSingleReviewAudience ? "Approval" : "HR Approval";
  // Does this list show HR's decision column (vs. the TL one)?
  const showHrColumn = kind !== "permission" || isSingleReviewAudience;
  const navigate = useNavigate();
  const location = useLocation();
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingRequestId, setUpdatingRequestId] = useState<string | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("all");
  const [teamLeadFilter, setTeamLeadFilter] = useState("all");
  const [hrFilter, setHrFilter] = useState("all");
  const [appliedStartDateFilter, setAppliedStartDateFilter] = useState("");
  const [appliedEndDateFilter, setAppliedEndDateFilter] = useState("");
  const [appliedLeaveTypeFilter, setAppliedLeaveTypeFilter] = useState("all");
  const [appliedTeamLeadFilter, setAppliedTeamLeadFilter] = useState("all");
  const [appliedHrFilter, setAppliedHrFilter] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<TeamSort | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const all = await teamRequestService.getTeamRequests(kind);
      setRequests(
        all.filter((request) => {
          if (isHrAudience) {
            return (
              request.requesterRole === "hr-executive" ||
              request.requesterRole === "hr-manager"
            );
          }
          if (isTlAudience) {
            return (
              isSingleStageRequest(request) &&
              request.requesterRole !== "hr-manager" &&
              // Only the HR Manager / Super Admin sees HR Executive requests in HR/TL.
              (isHrManager || request.requesterRole !== "hr-executive")
            );
          }
          return !isSingleStageRequest(request);
        }),
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load team requests.",
      );
    } finally {
      setLoading(false);
    }
  }, [isHrAudience, isHrManager, isTlAudience, kind]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    setFilterOpen(false);
  }, [location.pathname, kind]);

  const filteredRequests = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesSearch =
        !normalizedSearch ||
        `${request.employeeName} ${request.employeeId} ${request.title} ${request.description}`
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesStart =
        !appliedStartDateFilter || request.startDate >= appliedStartDateFilter;
      const matchesEnd =
        !appliedEndDateFilter || request.endDate <= appliedEndDateFilter;
      const matchesType =
        kind !== "leave" ||
        appliedLeaveTypeFilter === "all" ||
        request.leaveType === appliedLeaveTypeFilter;
      const matchesTeamLead =
        isSingleReviewAudience ||
        appliedTeamLeadFilter === "all" ||
        request.teamLeadApproval === appliedTeamLeadFilter;
      const matchesHr =
        !showHrColumn ||
        appliedHrFilter === "all" ||
        request.hrApproval === appliedHrFilter;
      return (
        matchesSearch &&
        matchesStart &&
        matchesEnd &&
        matchesType &&
        matchesTeamLead &&
        matchesHr
      );
    });
  }, [
    appliedEndDateFilter,
    appliedHrFilter,
    appliedLeaveTypeFilter,
    appliedStartDateFilter,
    appliedTeamLeadFilter,
    isSingleReviewAudience,
    kind,
    requests,
    search,
    showHrColumn,
  ]);

  const sortedRequests = useMemo(() => {
    if (!sort) return filteredRequests;
    const direction = sort.direction === "ascending" ? 1 : -1;
    return [...filteredRequests].sort((left, right) => {
      const leftValue = getSortValue(left, sort.key);
      const rightValue = getSortValue(right, sort.key);
      const comparison =
        typeof leftValue === "number" && typeof rightValue === "number"
          ? leftValue - rightValue
          : String(leftValue).localeCompare(String(rightValue));
      return comparison * direction;
    });
  }, [filteredRequests, sort]);

  const pageCount = Math.max(1, Math.ceil(sortedRequests.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const teamLeadStatusOptions = STATUS_OPTIONS.filter(
    (status) => status !== "Not sent",
  );
  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, pageCount));
  }, [pageCount]);
  const visibleRequests = sortedRequests.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const details = TEAM_PAGE_DETAILS[kind];
  const hrDriven = isHrMode && showHrColumn;
  const approvalField = hrDriven ? "hrApproval" : "teamLeadApproval";
  const groupLabel = isHrAudience
    ? "HR"
    : isHrManager
      ? isTlAudience
        ? "HR/TL"
        : "Employee"
      : isTlAudience
        ? "Team Lead"
        : "Team";
  const panelTitle =
    groupLabel === "Team" ? details.title : `${groupLabel} ${details.title}`;
  const pendingCount = requests.filter(
    (request) => request[approvalField] === "Pending",
  ).length;
  const approvedCount = requests.filter(
    (request) => request[approvalField] === "Approved",
  ).length;
  const rejectedCount = requests.filter(
    (request) => request[approvalField] === "Rejected",
  ).length;

  function toggleSort(key: TeamSortKey) {
    setPage(1);
    setSort((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "ascending" };
      }
      if (current.direction === "ascending") {
        return { key, direction: "descending" };
      }
      return null;
    });
  }

  function sortHeader(label: string, key: TeamSortKey) {
    return (
      <SortableTableHeader
        label={label}
        direction={sort?.key === key ? sort.direction : null}
        onSort={() => toggleSort(key)}
      />
    );
  }

  function openRequestDetails(request: EmployeeRequest) {
    const listRoute =
      kind === "leave"
        ? ROUTES.LEAVES
        : kind === "permission"
          ? ROUTES.PERMISSIONS
          : ROUTES.WFH;
    navigate(`${listRoute}/${encodeURIComponent(request.id)}`, {
      state: {
        backgroundLocation: location,
        requestView: isTlAudience ? "team-lead" : "team",
        teamRequest: true,
      },
    });
  }

  async function updateApproval(
    request: EmployeeRequest,
    decision: "Approved" | "Rejected",
  ) {
    if (updatingRequestId) return;
    setUpdatingRequestId(request.id);
    setError(null);
    try {
      const updated = isHrMode
        ? await teamRequestService.updateHrApproval(request.id, decision)
        : await teamRequestService.updateTeamLeadApproval(request.id, decision);
      setRequests((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Could not update the team request.",
      );
    } finally {
      setUpdatingRequestId(null);
    }
  }

  function clearFilters() {
    setStartDateFilter("");
    setEndDateFilter("");
    setLeaveTypeFilter("all");
    setTeamLeadFilter("all");
    setHrFilter("all");
    setAppliedStartDateFilter("");
    setAppliedEndDateFilter("");
    setAppliedLeaveTypeFilter("all");
    setAppliedTeamLeadFilter("all");
    setAppliedHrFilter("all");
    setPage(1);
  }

  function applyFilters() {
    setAppliedStartDateFilter(startDateFilter);
    setAppliedEndDateFilter(endDateFilter);
    setAppliedLeaveTypeFilter(leaveTypeFilter);
    setAppliedTeamLeadFilter(teamLeadFilter);
    setAppliedHrFilter(hrFilter);
    setPage(1);
    setFilterOpen(false);
  }

  function openFilters() {
    setStartDateFilter(appliedStartDateFilter);
    setEndDateFilter(appliedEndDateFilter);
    setLeaveTypeFilter(appliedLeaveTypeFilter);
    setTeamLeadFilter(appliedTeamLeadFilter);
    setHrFilter(appliedHrFilter);
    setFilterOpen(true);
  }

  return (
    <section className={`team-requests team-requests--${kind}`}>
      <TeamRequestSummaryCards
        kind={kind}
        groupLabel={groupLabel}
        hrDriven={hrDriven}
        total={requests.length}
        approved={approvedCount}
        rejected={rejectedCount}
        pending={pendingCount}
      />

      <section className="requests-panel card" aria-label={panelTitle}>
        <div className="requests-panel__heading">
          <div>
            <h2>{panelTitle}</h2>
            <p>{details.subtitle}</p>
            {isHrManager && isTlAudience && (
              <div className="tl-role-legend" aria-label="Role legend">
                <span className="tl-role-legend__item">
                  <span className="tl-role-dot tl-role-dot--team-lead" aria-hidden="true" />
                  Team Lead
                </span>
                <span className="tl-role-legend__item">
                  <span className="tl-role-dot tl-role-dot--hr-executive" aria-hidden="true" />
                  HR Executive
                </span>
              </div>
            )}
          </div>
          <div className="requests-panel__tools">
            <label className="requests-search">
              <span className="sr-only">Search team requests</span>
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
                placeholder={details.searchPlaceholder}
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

        {error && (
          <StatusBanner
            tone="error"
            message={error}
            actionLabel={loading ? undefined : "Retry"}
            onAction={loading ? undefined : () => void loadRequests()}
          />
        )}

        {loading ? (
          <div className="card loading-state" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p>Loading team requests...</p>
          </div>
        ) : error && requests.length === 0 ? null : filteredRequests.length ===
          0 ? (
          <div className="requests-empty" role="status">
            <span className="requests-empty__icon" aria-hidden="true">
              <SunIcon />
            </span>
            <h3>
              {requests.length
                ? "No requests match these filters"
                : "No team requests yet"}
            </h3>
            <p>
              {requests.length
                ? "Try changing the search text or filters."
                : "Team requests will appear here when members submit them."}
            </p>
          </div>
        ) : (
          <>
            <div className="requests-table-wrap">
              <table
                className={`requests-table team-requests-table team-requests-table--${kind}`}
              >
                <thead>
                  <tr>
                    {sortHeader("Employee", "employeeName")}
                    {sortHeader(
                      kind === "leave"
                        ? "Leave Title"
                        : kind === "wfh"
                          ? "Request Title"
                          : "Request Title",
                      "title",
                    )}
                    {sortHeader("Description", "description")}
                    {kind === "leave" && sortHeader("Leave Type", "leaveType")}
                    {kind === "leave" ? (
                      <>
                        {sortHeader("Leave From", "startDate")}
                        {sortHeader("Leave To", "endDate")}
                      </>
                    ) : kind === "wfh" ? (
                      <>
                        {sortHeader("Start Date", "startDate")}
                        {sortHeader("End Date", "endDate")}
                      </>
                    ) : (
                      <>
                        {sortHeader("Date", "startDate")}
                        {sortHeader("From", "startTime")}
                        {sortHeader("To", "endTime")}
                        {sortHeader("Duration", "hours")}
                      </>
                    )}
                    {!isSingleReviewAudience &&
                      sortHeader("TL Approval", "teamLeadApproval")}
                    {showHrColumn && sortHeader(hrLabel, "hrApproval")}
                    {!isAdminReadOnly && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {visibleRequests.map((request) => {
                    return (
                      <tr
                        key={request.id}
                        className="requests-table__row team-requests-table__row"
                        role="link"
                        tabIndex={0}
                        aria-label={`View ${request.title} details`}
                        onClick={() => openRequestDetails(request)}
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
                        <td className="team-requests-table__employee">
                          <strong>
                            {isHrManager && isTlAudience && (
                              <span
                                className={`tl-role-dot tl-role-dot--${request.requesterRole}`}
                                style={{ marginRight: 6 }}
                                aria-hidden="true"
                              />
                            )}
                            {request.employeeName}
                          </strong>
                          <small>{request.employeeId}</small>
                        </td>
                        <td className="requests-table__title">
                          {request.title}
                        </td>
                        <td className="requests-table__description">
                          {request.description}
                        </td>
                        {kind === "leave" && (
                          <td>{request.leaveType ?? "—"}</td>
                        )}
                        {kind === "leave" || kind === "wfh" ? (
                          <>
                            <td>{formatDate(request.startDate)}</td>
                            <td>{formatDate(request.endDate)}</td>
                          </>
                        ) : (
                          <>
                            <td>{formatDate(request.startDate)}</td>
                            <td>{formatRequestTime(request.startTime)}</td>
                            <td>{formatRequestTime(request.endTime)}</td>
                            <td>{request.hours ?? "—"} h</td>
                          </>
                        )}
                        {!isSingleReviewAudience && (
                          <td>
                            <StatusPill state={request.teamLeadApproval} />
                          </td>
                        )}
                        {showHrColumn && (
                          <>
                            <td>
                              <StatusPill state={request.hrApproval} />
                            </td>
                          </>
                        )}
                        {!isAdminReadOnly && (
                          <td>
                            <DecisionActions
                              request={request}
                              mode={mode}
                              disabled={updatingRequestId !== null}
                              onDecision={(selected, decision) =>
                                void updateApproval(selected, decision)
                              }
                            />
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="requests-pagination">
              <span>
                Showing{" "}
                {Math.min((safePage - 1) * PAGE_SIZE + 1, filteredRequests.length)}–
                {Math.min(safePage * PAGE_SIZE, filteredRequests.length)} of{" "}
                {filteredRequests.length} requests
              </span>
              <PaginationControls
                page={safePage}
                pageCount={pageCount}
                onPageChange={setPage}
              />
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
                <span>{kind === "leave" ? "Leave From" : "Start Date"}</span>
                <DateFilterInput
                  ariaLabel={
                    kind === "leave" ? "Leave from date" : "Start date"
                  }
                  value={startDateFilter}
                  max={endDateFilter || undefined}
                  onChange={setStartDateFilter}
                />
              </label>
              <label>
                <span>{kind === "leave" ? "Leave To" : "End Date"}</span>
                <DateFilterInput
                  ariaLabel={kind === "leave" ? "Leave to date" : "End date"}
                  value={endDateFilter}
                  min={startDateFilter || undefined}
                  onChange={setEndDateFilter}
                />
              </label>
              {kind === "leave" && (
                <label>
                  <span>Leave Type</span>
                  <select
                    value={leaveTypeFilter}
                    onChange={(event) => setLeaveTypeFilter(event.target.value)}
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
              )}
              {!isSingleReviewAudience && (
                <label>
                  <span>TL Approval</span>
                  <select
                    value={teamLeadFilter}
                    onChange={(event) => setTeamLeadFilter(event.target.value)}
                  >
                    <option value="all">Select</option>
                    {teamLeadStatusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {showHrColumn && (
                <label>
                  <span>{hrLabel}</span>
                  <select
                    value={hrFilter}
                    onChange={(event) => setHrFilter(event.target.value)}
                  >
                    <option value="all">Select</option>
                    {(isSingleReviewAudience ? teamLeadStatusOptions : STATUS_OPTIONS).map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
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
                Apply Filter
              </button>
            </div>
          </aside>
        )}
      </section>
    </section>
  );
}
