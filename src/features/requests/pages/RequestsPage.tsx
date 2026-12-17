import { useCallback, useEffect, useMemo, useState } from "react";
import { hasHrWorkspace } from "@/features/authentication/utils/roleAccess";
import { useLocation, useNavigate } from "react-router-dom";
import { CalendarIcon, ClockIcon, PlusIcon, SunIcon } from "@/assets/icons";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { StatusBanner } from "@/components/common/StatusBanner";
import { PageBackButton } from "@/components/common/PageBackButton";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PaginationControls } from "@/components/common/PaginationControls";
import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { TeamRequestsView } from "@/features/requests/components/TeamRequestsView";
import { requestService } from "@/features/requests/services/requestService";
import { formatRequestTime } from "@/features/requests/utils/formatRequestTime";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";
import { PERMISSION_SUMMARY } from "@/features/requests/mockData";
import { filterPermissionRequests } from "@/features/requests/permissionGridUtils";
import { useAppSelector } from "@/hooks/useAppSelector";
import {
  compareNumberValues,
  compareTextValues,
  dateSortValue,
  numberSortValue,
  prioritySortValue,
  sortRows,
  timeSortValue,
  type SortDirection,
  type SortValue,
} from "@/utils/sorting";
import "./RequestsPage.css";

interface RequestsPageProps {
  kind: RequestKind;
}

const PAGE_SIZE = 10;
const REQUEST_APPROVAL_ORDER = ["Not sent", "Pending", "Approved", "Rejected"];

type RequestSortKey =
  | "title"
  | "description"
  | "leaveType"
  | "startDate"
  | "endDate"
  | "startTime"
  | "endTime"
  | "duration"
  | "teamLeadApproval"
  | "hrApproval";

interface RequestSort {
  kind: RequestKind;
  key: RequestSortKey;
  direction: Exclude<SortDirection, null>;
}

function requestSortValue(
  request: EmployeeRequest,
  key: RequestSortKey,
): SortValue {
  switch (key) {
    case "title":
      return request.title;
    case "description":
      return request.description;
    case "leaveType":
      return request.leaveType;
    case "startDate":
      return dateSortValue(request.startDate);
    case "endDate":
      return dateSortValue(request.endDate);
    case "startTime":
      return timeSortValue(request.startTime);
    case "endTime":
      return timeSortValue(request.endTime);
    case "duration":
      return numberSortValue(request.hours);
    case "teamLeadApproval":
      return prioritySortValue(
        request.teamLeadApproval,
        REQUEST_APPROVAL_ORDER,
      );
    case "hrApproval":
      return prioritySortValue(request.hrApproval, REQUEST_APPROVAL_ORDER);
  }
}

function compareRequestSortValues(
  key: RequestSortKey,
  left: SortValue,
  right: SortValue,
): number {
  if (key === "title" || key === "description" || key === "leaveType") {
    return compareTextValues(left, right);
  }
  return compareNumberValues(left, right);
}

const KIND_DETAILS: Record<
  RequestKind,
  {
    title: string;
    description: string;
    listTitle: string;
    listSubtitle: string;
    requestRoute: string;
  }
> = {
  leave: {
    title: "Leaves",
    description: "Track your leave balance and manage requests",
    listTitle: "My Leave Requests",
    listSubtitle:
      "10 requests per page · Track my leave requests and approval status",
    requestRoute: ROUTES.LEAVES_REQUEST,
  },
  permission: {
    title: "Permissions",
    description: "Track your permission balance and manage requests",
    listTitle: "My Permission Requests",
    listSubtitle:
      "10 requests per page · Track my permission requests and approval status",
    requestRoute: ROUTES.PERMISSIONS_REQUEST,
  },
  wfh: {
    title: "Work From Home",
    description: "Track your Work From home taken and manage requests.",
    listTitle: "WFH Requests",
    listSubtitle:
      "10 requests per page · Track my WFH requests and approval status",
    requestRoute: ROUTES.WFH_REQUEST,
  },
};

const LEAVE_BALANCES = [
  { name: "Casual Leave", tone: "casual", total: 5, used: 2, available: 3 },
  { name: "Sick Leave", tone: "sick", total: 3, used: 1, available: 2 },
];

function RequestEditIcon() {
  return (
    <svg
      width="27"
      height="27"
      viewBox="0 0 27 27"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20.5 0.5H6.5C3.18629 0.5 0.5 3.18629 0.5 6.5V20.5C0.5 23.8137 3.18629 26.5 6.5 26.5H20.5C23.8137 26.5 26.5 23.8137 26.5 20.5V6.5C26.5 3.18629 23.8137 0.5 20.5 0.5Z"
        fill="white"
        stroke="#DED4F4"
      />
      <path
        d="M7.5 19.5L8.5 15.5L15.5 8.5L19.5 12.5L12.5 19.5H7.5Z"
        stroke="#7038DF"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RequestDeleteIcon() {
  return (
    <svg
      width="27"
      height="27"
      viewBox="0 0 27 27"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20.5 0.5H6.5C3.18629 0.5 0.5 3.18629 0.5 6.5V20.5C0.5 23.8137 3.18629 26.5 6.5 26.5H20.5C23.8137 26.5 26.5 23.8137 26.5 20.5V6.5C26.5 3.18629 23.8137 0.5 20.5 0.5Z"
        fill="white"
        stroke="#F2DADA"
      />
      <path
        d="M7.5 7.5H19.5M10.5 7.5V5.5H16.5V7.5M8.5 10.5L9.5 21.5H17.5L18.5 10.5M12.5 12.5V19.5M15.5 12.5V19.5"
        stroke="#C63F4D"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function areRequestActionsLocked(request: EmployeeRequest): boolean {
  const hasFinalDecision = (state: ApprovalState) =>
    state === "Approved" || state === "Rejected";

  if (request.kind === "permission") {
    return hasFinalDecision(request.teamLeadApproval);
  }
  return (
    hasFinalDecision(request.teamLeadApproval) ||
    hasFinalDecision(request.hrApproval)
  );
}

function RequestActions({
  request,
  requestRoute,
  onDelete,
  isDeleting,
}: {
  request: EmployeeRequest;
  requestRoute: string;
  onDelete: (request: EmployeeRequest) => void;
  isDeleting: boolean;
}) {
  const navigate = useNavigate();
  const isApprovalLocked = areRequestActionsLocked(request);

  return (
    <div className="request-action-icons">
      {request.employeeId === DEFAULT_EMPLOYEE.id && (
        <button
          type="button"
          className="request-action-icon request-action-icon--edit"
          onClick={() =>
            navigate(requestRoute, {
              state: { request },
            })
          }
          aria-label={`Edit ${request.title}`}
          title={
            isApprovalLocked
              ? "Editing is disabled after approval"
              : "Edit request"
          }
          disabled={isApprovalLocked}
        >
          <RequestEditIcon />
        </button>
      )}
      <button
        type="button"
        className="request-action-icon request-action-icon--delete"
        onClick={() => onDelete(request)}
        aria-label={`Delete ${request.title}`}
        title={
          isApprovalLocked
            ? "Deleting is disabled after approval"
            : "Delete request"
        }
        disabled={isApprovalLocked || isDeleting}
      >
        <RequestDeleteIcon />
      </button>
    </div>
  );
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
  const user = useAppSelector((state) => state.auth.session.user);
  const isHrExecutive = hasHrWorkspace(user.role);
  const [teamView, setTeamView] = useState(false);
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingRequestId, setDeletingRequestId] = useState<string | null>(
    null,
  );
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
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<RequestSort | null>(null);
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
      state: { backgroundLocation: location, requestOverride: request },
    });
  }

  async function deleteRequest(request: EmployeeRequest) {
    if (deletingRequestId) return;
    setDeletingRequestId(request.id);
    setError(null);
    try {
      await requestService.deleteRequest(request.id);
      setRequests((currentRequests) =>
        currentRequests.filter((current) => current.id !== request.id),
      );
      setPage(1);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not remove request.",
      );
    } finally {
      setDeletingRequestId(null);
    }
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

  function toggleSort(key: RequestSortKey) {
    setPage(1);
    setSort((current) => {
      if (!current || current.kind !== kind || current.key !== key) {
        return { kind, key, direction: "ascending" };
      }
      if (current.direction === "ascending") {
        return { ...current, direction: "descending" };
      }
      return null;
    });
  }

  const activeSort = sort?.kind === kind ? sort : null;
  const sortedRequests = useMemo(
    () =>
      sortRows(
        filteredRequests,
        activeSort?.direction ?? null,
        (request) =>
          activeSort ? requestSortValue(request, activeSort.key) : null,
        (left, right) =>
          activeSort
            ? compareRequestSortValues(activeSort.key, left, right)
            : 0,
      ),
    [activeSort, filteredRequests],
  );
  const pageCount = Math.max(1, Math.ceil(sortedRequests.length / PAGE_SIZE));
  const visibleRequests = sortedRequests.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );
  const renderSortHeader = (label: string, key: RequestSortKey) => (
    <SortableTableHeader
      label={label}
      direction={activeSort?.key === key ? activeSort.direction : null}
      onSort={() => toggleSort(key)}
    />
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
          <PageBackButton
            to={ROUTES.DASHBOARD}
            ariaLabel={`Back from ${details.title}`}
          />
          <div>
            <h1>{details.title}</h1>
            <p>{details.description}</p>
          </div>
        </div>
        {(!isHrExecutive || !teamView) && (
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
        )}
      </header>

      {isHrExecutive && (
        <div
          className="requests-view-switch"
          role="tablist"
          aria-label={`${details.title} views`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={!teamView}
            className={!teamView ? "is-active" : ""}
            onClick={() => setTeamView(false)}
          >
            My {kind === "leave" ? "Leaves" : kind === "permission" ? "Permissions" : "WFH"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={teamView}
            className={teamView ? "is-active" : ""}
            onClick={() => setTeamView(true)}
          >
            Team {kind === "leave" ? "Leaves" : kind === "permission" ? "Permissions" : "WFH"}
          </button>
        </div>
      )}

      {isHrExecutive && teamView ? (
        <TeamRequestsView
          kind={kind}
          requests={requests}
          onView={openRequestDetails}
        />
      ) : (
        <>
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
                      style={{
                        width: `${(balance.used / balance.total) * 100}%`,
                      }}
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

          <section
            className="requests-panel card"
            aria-label={details.listTitle}
          >
            <div className="requests-panel__heading">
              <div>
                <h2>{details.listTitle}</h2>
                <p>{details.listSubtitle}</p>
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
              <div
                className="card loading-state"
                role="status"
                aria-live="polite"
              >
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
                        {renderSortHeader(
                          kind === "wfh"
                            ? "WFH Title"
                            : kind === "permission"
                              ? "Request Title"
                              : "Leave Title",
                          "title",
                        )}
                        {renderSortHeader("Description", "description")}
                        {kind === "leave" &&
                          renderSortHeader("Leave Type", "leaveType")}
                        {kind === "leave" ? (
                          <>
                            {renderSortHeader("Leave From", "startDate")}
                            {renderSortHeader("Leave To", "endDate")}
                          </>
                        ) : kind === "wfh" ? (
                          <>
                            {renderSortHeader("Start Date", "startDate")}
                            {renderSortHeader("End Date", "endDate")}
                          </>
                        ) : (
                          renderSortHeader("Date", "startDate")
                        )}
                        {kind === "permission" ? (
                          <>
                            {renderSortHeader("Time From", "startTime")}
                            {renderSortHeader("Time To", "endTime")}
                            {renderSortHeader("Duration", "duration")}
                            {renderSortHeader(
                              "TL Approval",
                              "teamLeadApproval",
                            )}
                            <th>Action</th>
                          </>
                        ) : (
                          <>
                            {renderSortHeader(
                              "TL Approval",
                              "teamLeadApproval",
                            )}
                            {renderSortHeader("HR Approval", "hrApproval")}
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
                              <td>{formatRequestTime(request.startTime)}</td>
                              <td>{formatRequestTime(request.endTime)}</td>
                              <td>{request.hours ?? "—"} h</td>
                              <td>
                                <ApprovalPill
                                  state={request.teamLeadApproval}
                                />
                              </td>
                              <td>
                                <RequestActions
                                  request={request}
                                  requestRoute={details.requestRoute}
                                  onDelete={(selected) =>
                                    void deleteRequest(selected)
                                  }
                                  isDeleting={deletingRequestId !== null}
                                />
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
                              <RequestActions
                                request={request}
                                requestRoute={details.requestRoute}
                                onDelete={(selected) =>
                                  void deleteRequest(selected)
                                }
                                isDeleting={deletingRequestId !== null}
                              />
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
                    {Math.min(
                      (page - 1) * PAGE_SIZE + 1,
                      filteredRequests.length,
                    )}
                    –{Math.min(page * PAGE_SIZE, filteredRequests.length)} of{" "}
                    {filteredRequests.length}
                    {kind === "leave" ? " requests" : ""}
                  </span>
                  <PaginationControls
                    page={page}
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
                    <span>
                      {kind === "leave"
                        ? "Leave From"
                        : kind === "permission"
                          ? "From Date"
                          : "Start Date"}
                    </span>
                    <DateFilterInput
                      ariaLabel={
                        kind === "leave"
                          ? "Leave from date"
                          : kind === "permission"
                            ? "From date"
                            : "Start date"
                      }
                      value={startDateFilter}
                      onChange={setStartDateFilter}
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
                    <DateFilterInput
                      ariaLabel={
                        kind === "leave"
                          ? "Leave to date"
                          : kind === "permission"
                            ? "To date"
                            : "End date"
                      }
                      value={endDateFilter}
                      onChange={setEndDateFilter}
                    />
                  </label>
                  {kind === "leave" && (
                    <>
                      <label>
                        <span>Leave Type</span>
                        <select
                          value={typeFilter}
                          onChange={(event) =>
                            setTypeFilter(event.target.value)
                          }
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
                        onChange={(event) =>
                          setTeamLeadFilter(event.target.value)
                        }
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
        </>
      )}
    </div>
  );
}
