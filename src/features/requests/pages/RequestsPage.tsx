import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  CalendarIcon, ClockIcon, PlusIcon, SunIcon } from "@/assets/icons";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { StatusBanner } from "@/components/common/StatusBanner";
import { PageBackButton } from "@/components/common/PageBackButton";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PaginationControls } from "@/components/common/PaginationControls";
import { DEFAULT_EMPLOYEE } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  hasHrManagerViewAccess,
  hasHrWorkspace,
  isSuperAdmin,
} from "@/features/authentication/roles";
import {
  getHrApprovalLabel,
  getTeamLeadOwnRequestHrApproval,
} from "@/features/requests/approvalUtils";
import { requestService } from "@/features/requests/services/requestService";
import { formatRequestTime } from "@/features/requests/utils/formatRequestTime";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";
import { PERMISSION_SUMMARY } from "@/features/requests/mockData";
import { filterPermissionRequests } from "@/features/requests/permissionGridUtils";
import {
  TeamRequestsPage,
  TeamRequestSummaryCards,
} from "@/features/teamLead/pages/TeamRequestsPage";
import { isDatePickerCalendarTarget } from "@/utils/datePicker";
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
import { isLopLeave } from "@/features/requests/utils/lop";
import { wfhAccessService } from "@/features/requests/services/wfhAccessService";
import "./RequestsPage.css";

interface RequestsPageProps {
  kind: RequestKind;
  showTeamRequests?: boolean;
}

const PAGE_SIZE = 10;
const REQUEST_APPROVAL_ORDER = ["Not sent", "Pending", "Approved", "Rejected"];

/** "my" = own requests, "hr" = HR requests (Super Admin only), "team-lead" = TL/HR requests, "team" = employee requests. */
type RequestView = "my" | "hr" | "team-lead" | "team";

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

function getDisplayLeaveType(leaveType?: string): string {
  if (!leaveType || leaveType.trim().toUpperCase() === "LOP") {
    return "—";
  }
  return leaveType;
}

function requestSortValue(
  request: EmployeeRequest,
  key: RequestSortKey,
  isTeamLeadOwnRequestView = false,
): SortValue {
  switch (key) {
    case "title":
      return request.title;
    case "description":
      return request.description;
    case "leaveType":
      return getDisplayLeaveType(request.leaveType);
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
      return prioritySortValue(
        isTeamLeadOwnRequestView
          ? getTeamLeadOwnRequestHrApproval(request)
          : request.hrApproval,
        REQUEST_APPROVAL_ORDER,
      );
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

interface SummaryKpiCard {
  key: string;
  title: string;
  description: string;
  value: number;
  unit: string;
  progressPercent: number;
  metaLeft: string;
  metaRight: string;
  icon: "clock" | "calendar" | "sun";
  variantClass?: string;
}

function getSummaryKpiCards(kind: RequestKind): SummaryKpiCard[] {
  if (kind === "leave") {
    return LEAVE_BALANCES.map((balance) => ({
      key: balance.name,
      title: balance.name,
      description: "2026 leave entitlement",
      value: balance.available,
      unit: "days available",
      progressPercent: (balance.used / balance.total) * 100,
      metaLeft: `${balance.total} days total / ${balance.used} used`,
      metaRight: `${balance.used} of ${balance.total} days used`,
      icon: balance.tone === "sick" ? "sun" : "calendar",
      variantClass:
        balance.tone === "sick"
          ? "permission-summary-card--used permission-summary-card--sick"
          : undefined,
    }));
  }

  if (kind === "permission") {
    const totalHours = PERMISSION_SUMMARY.available + PERMISSION_SUMMARY.used;
    return [
      {
        key: "available",
        title: "Available Permission Hours",
        description: PERMISSION_SUMMARY.availableDescription,
        value: PERMISSION_SUMMARY.available,
        unit: "hours available",
        progressPercent: (PERMISSION_SUMMARY.available / totalHours) * 100,
        metaLeft: PERMISSION_SUMMARY.availableMetaLeft,
        metaRight: PERMISSION_SUMMARY.availableMetaRight,
        icon: "clock",
      },
      {
        key: "used",
        title: "Permission Used",
        description: PERMISSION_SUMMARY.usedDescription,
        value: PERMISSION_SUMMARY.used,
        unit: "hours used",
        progressPercent: (PERMISSION_SUMMARY.used / totalHours) * 100,
        metaLeft: PERMISSION_SUMMARY.usedMetaLeft,
        metaRight: PERMISSION_SUMMARY.usedMetaRight,
        icon: "calendar",
        variantClass: "permission-summary-card--used",
      },
    ];
  }

  return [];
}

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

  if (request.kind === "wfh" && request.status === "Pending") return false;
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
  const user = useCurrentUser();
  const isApprovalLocked = areRequestActionsLocked(request);

  return (
    <div className="request-action-icons">
      {(request.employeeId === DEFAULT_EMPLOYEE.id ||
        request.employeeId === user.id) && (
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

export function RequestsPage({
  kind,
  showTeamRequests = false,
}: RequestsPageProps) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const isHrUser = hasHrWorkspace(user.demoRole);
  const hrApprovalLabel = isHrUser ? "Approval" : getHrApprovalLabel(user.demoRole);
  const isAdminReadOnly = isSuperAdmin(user.demoRole);
  const isHrManager = hasHrManagerViewAccess(user.demoRole);
  const requestedView = (
    location.state as { requestView?: RequestView } | null
  )?.requestView;
  const [activeView, setActiveView] = useState<RequestView>(
    isAdminReadOnly
      ? requestedView && requestedView !== "my"
        ? requestedView
        : "hr"
      : showTeamRequests
        ? requestedView === "team-lead" && !isHrUser
          ? "team"
          : (requestedView ?? "my")
        : "my",
  );
  const effectiveView: RequestView =
    isAdminReadOnly && activeView === "my" ? "hr" : activeView;
  const isTeamView =
    effectiveView === "team" ||
    effectiveView === "team-lead";
  const [wfhEnabled, setWfhEnabled] = useState(() => wfhAccessService.isEnabled());
  const wfhBlocked = kind === "wfh" && !wfhEnabled;
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingRequestId, setDeletingRequestId] = useState<string | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [lopFilter, setLopFilter] = useState("");
  const [teamLeadFilter, setTeamLeadFilter] = useState("all");
  const [hrFilter, setHrFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [appliedTypeFilter, setAppliedTypeFilter] = useState("all");
  const [appliedLopFilter, setAppliedLopFilter] = useState("");
  const [appliedTeamLeadFilter, setAppliedTeamLeadFilter] = useState("all");
  const [appliedHrFilter, setAppliedHrFilter] = useState("all");
  const [appliedStartDateFilter, setAppliedStartDateFilter] = useState("");
  const [appliedEndDateFilter, setAppliedEndDateFilter] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [dateFilterError, setDateFilterError] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<RequestSort | null>(null);
  const filterDrawerRef = useRef<HTMLElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const details = KIND_DETAILS[kind];
  const summaryCards = getSummaryKpiCards(kind);
  const isPermOrWfh = kind === "permission" || kind === "wfh";
  const isTeamLeadOwnRequestView =
    showTeamRequests && (effectiveView === "my" || effectiveView === "hr");

  useEffect(() => {
    setFilterOpen(false);
    setDateFilterError("");
  }, [kind, location.pathname]);

  useEffect(() => {
    if (!filterOpen) return undefined;
    function handleOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !isDatePickerCalendarTarget(event.target) &&
        !filterDrawerRef.current?.contains(target) &&
        !filterButtonRef.current?.contains(target)
      ) {
        setFilterOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setFilterOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [filterOpen]);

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
    if (showTeamRequests && isTeamView) return;
    void loadRequests();
  }, [isTeamView, loadRequests, location.key, showTeamRequests]);

  function openRequestDetails(request: EmployeeRequest) {
    const route =
      kind === "leave"
        ? ROUTES.LEAVES
        : kind === "permission"
          ? ROUTES.PERMISSIONS
          : ROUTES.WFH;
    navigate(`${route}/${encodeURIComponent(request.id)}`, {
      state: {
        backgroundLocation: location,
        requestView: effectiveView,
        teamRequest: false,
      },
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
        isTeamLeadOwnRequestView ? "all" : appliedTeamLeadFilter,
        appliedHrFilter,
        isTeamLeadOwnRequestView,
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
        !appliedLopFilter ||
        (appliedLopFilter === "LOP" && isLopLeave(request)) ||
        (appliedLopFilter === "Non-LOP" && !isLopLeave(request));
      const matchesTeamLead =
        isTeamLeadOwnRequestView ||
        appliedTeamLeadFilter === "all" ||
        request.teamLeadApproval === appliedTeamLeadFilter;
      const hrApproval = isTeamLeadOwnRequestView
        ? getTeamLeadOwnRequestHrApproval(request)
        : request.hrApproval;
      const matchesHr =
        appliedHrFilter === "all" || hrApproval === appliedHrFilter;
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
    isTeamLeadOwnRequestView,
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
          activeSort
            ? requestSortValue(
                request,
                activeSort.key,
                isTeamLeadOwnRequestView,
              )
            : null,
        (left, right) =>
          activeSort
            ? compareRequestSortValues(activeSort.key, left, right)
            : 0,
      ),
    [activeSort, filteredRequests, isTeamLeadOwnRequestView],
  );
  const pageCount = Math.max(1, Math.ceil(sortedRequests.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, pageCount));
  }, [pageCount]);
  const visibleRequests = sortedRequests.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );
  const renderSortHeader = (label: string, key: RequestSortKey) => (
    <SortableTableHeader
      label={label}
      direction={activeSort?.key === key ? activeSort.direction : null}
      onSort={() => toggleSort(key)}
    />
  );

  function handleFilterStartDateChange(nextStartDate: string) {
    setStartDateFilter(nextStartDate);
    setDateFilterError("");
    if (
      isPermOrWfh &&
      nextStartDate &&
      endDateFilter &&
      endDateFilter < nextStartDate
    ) {
      setEndDateFilter("");
    }
  }

  function handleFilterEndDateChange(nextEndDate: string) {
    setEndDateFilter(nextEndDate);
    setDateFilterError("");
    if (
      isPermOrWfh &&
      nextEndDate &&
      startDateFilter &&
      startDateFilter > nextEndDate
    ) {
      setStartDateFilter("");
    }
  }

  function clearFilters() {
    setTypeFilter("all");
    setLopFilter("");
    setTeamLeadFilter("all");
    setHrFilter("all");
    setStartDateFilter("");
    setEndDateFilter("");
    setDateFilterError("");
    setAppliedTypeFilter("all");
    setAppliedLopFilter("");
    setAppliedTeamLeadFilter("all");
    setAppliedHrFilter("all");
    setAppliedStartDateFilter("");
    setAppliedEndDateFilter("");
    setPage(1);
  }

  function applyFilters() {
    if (
      isPermOrWfh &&
      startDateFilter &&
      endDateFilter &&
      startDateFilter > endDateFilter
    ) {
      setDateFilterError("Start date must be on or before end date.");
      return;
    }
    setDateFilterError("");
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
    setStartDateFilter(appliedStartDateFilter);
    setEndDateFilter(appliedEndDateFilter);
    setTypeFilter(appliedTypeFilter);
    setLopFilter(appliedLopFilter);
    setTeamLeadFilter(appliedTeamLeadFilter);
    setHrFilter(appliedHrFilter);
    setDateFilterError("");
    setFilterOpen((open) => !open);
  }

  const panelTitle = isAdminReadOnly
    ? kind === "leave"
      ? "HR Manager Leave Requests"
      : kind === "permission"
        ? "HR Manager Permission Requests"
        : "HR Manager WFH Requests"
    : details.listTitle;
  const panelSubtitle = isAdminReadOnly
    ? kind === "leave"
      ? "10 requests per page · Track HR Manager leave requests and approval status"
      : kind === "permission"
        ? "10 requests per page · Track HR Manager permission requests and approval status"
        : "10 requests per page · Track HR Manager WFH requests and approval status"
    : details.listSubtitle;
  const hrManagerDecisionStates = useMemo(
    () => requests.map((request) => getTeamLeadOwnRequestHrApproval(request)),
    [requests],
  );
  const hrManagerApprovedCount = hrManagerDecisionStates.filter(
    (state) => state === "Approved",
  ).length;
  const hrManagerRejectedCount = hrManagerDecisionStates.filter(
    (state) => state === "Rejected",
  ).length;
  const hrManagerPendingCount = hrManagerDecisionStates.filter(
    (state) => state === "Pending",
  ).length;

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
            <p>
              {isAdminReadOnly
                ? details.description.replace(/^Track your /i, "View ")
                : details.description}
            </p>
          </div>
        </div>
        <div className="requests-page__actions">
          {effectiveView === "my" && !isAdminReadOnly && (
            <button
              type="button"
              className="btn-primary"
              disabled={wfhBlocked}
              title={wfhBlocked ? "WFH requests are disabled by the HR Manager" : undefined}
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
          {isHrManager && !isAdminReadOnly && kind === "wfh" && (
            <label className="wfh-toggle">
              <span>WFH requests {wfhEnabled ? "enabled" : "disabled"}</span>
              <input
                type="checkbox"
                role="switch"
                checked={wfhEnabled}
                onChange={(event) => {
                  wfhAccessService.setEnabled(event.target.checked);
                  setWfhEnabled(event.target.checked);
                }}
              />
            </label>
          )}
        </div>
      </header>

      {showTeamRequests && (
        <div
          className="request-view-tabs"
          role="tablist"
          aria-label="Request view"
        >
          {!isAdminReadOnly && (
            <button
              type="button"
              role="tab"
              aria-selected={effectiveView === "my"}
              className={effectiveView === "my" ? "is-active" : ""}
              onClick={() => setActiveView("my")}
            >
              {kind === "leave"
                ? "My Leaves"
                : kind === "permission"
                  ? "My Permissions"
                  : "My WFH"}
            </button>
          )}
          {isAdminReadOnly && (
            <button
              type="button"
              role="tab"
              aria-selected={effectiveView === "hr"}
              className={effectiveView === "hr" ? "is-active" : ""}
              onClick={() => setActiveView("hr")}
            >
              HR Manager{" "}
              {kind === "leave" ? "Leaves" : kind === "permission" ? "Permissions" : "WFH"}
            </button>
          )}
          {isHrUser && (
            <button
              type="button"
              role="tab"
              aria-selected={effectiveView === "team-lead"}
              className={effectiveView === "team-lead" ? "is-active" : ""}
              onClick={() => setActiveView("team-lead")}
            >
              {isHrManager ? "HR/TL" : "Team Lead"}{" "}
              {kind === "leave" ? "Leaves" : kind === "permission" ? "Permissions" : "WFH"}
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={effectiveView === "team"}
            className={effectiveView === "team" ? "is-active" : ""}
            onClick={() => setActiveView("team")}
          >
            {isHrManager ? "Employee" : "Team"}{" "}
            {kind === "leave" ? "Leaves" : kind === "permission" ? "Permissions" : "WFH"}
          </button>
        </div>
      )}

      {wfhBlocked && effectiveView === "my" && (
        <StatusBanner tone="error" message="WFH requests are disabled by the HR Manager." />
      )}

      {showTeamRequests && isTeamView ? (
        <TeamRequestsPage
          key={effectiveView}
          kind={kind}
          mode={isHrUser ? "hr" : "team-lead"}
          audience={effectiveView === "team-lead" ? "team-lead" : "employee"}
        />
      ) : (
        <div className={isAdminReadOnly ? "team-requests" : undefined}>
          {isAdminReadOnly ? (
            <TeamRequestSummaryCards
              kind={kind}
              groupLabel="HR Manager"
              hrDriven
              total={requests.length}
              approved={hrManagerApprovedCount}
              rejected={hrManagerRejectedCount}
              pending={hrManagerPendingCount}
            />
          ) : (
            summaryCards.length > 0 && (
              <section
                className="request-summary-grid permission-summary-grid"
                aria-label={
                  kind === "leave"
                    ? "Leave balance"
                    : `${details.title} balance summary`
                }
              >
                {summaryCards.map((card) => (
                  <article
                    key={card.key}
                    className={`permission-summary-card ${card.variantClass ?? ""} card`.trim()}
                  >
                    <span
                      className="request-summary-card__icon"
                      aria-hidden="true"
                    >
                      {card.icon === "clock" ? (
                        <ClockIcon />
                      ) : card.icon === "sun" ? (
                        <SunIcon />
                      ) : (
                        <CalendarIcon />
                      )}
                    </span>
                    <div className="permission-summary-card__body">
                      <h2>{card.title}</h2>
                      <p>{card.description}</p>
                      <div className="permission-summary-card__track">
                        <span
                          className="permission-summary-card__fill"
                          style={{ width: `${card.progressPercent}%` }}
                        />
                      </div>
                      <div className="permission-summary-card__meta">
                        <span>{card.metaLeft}</span>
                        <span>{card.metaRight}</span>
                      </div>
                    </div>
                    <strong>
                      {card.value}
                      <span>{card.unit}</span>
                    </strong>
                  </article>
                ))}
              </section>
            )
          )}

          <section
            className="requests-panel card"
            aria-label={panelTitle}
          >
            <div className="requests-panel__heading">
              <div>
                <h2>{panelTitle}</h2>
                <p>{panelSubtitle}</p>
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
                  ref={filterButtonRef}
                  type="button"
                  className="requests-filter-btn"
                  onClick={openFilters}
                  aria-label="Filter requests"
                  aria-expanded={filterOpen}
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
                {!requests.length && !isAdminReadOnly && (
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={wfhBlocked}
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
                              ? "Permission Title"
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
                            {isTeamLeadOwnRequestView
                              ? renderSortHeader(hrApprovalLabel, "hrApproval")
                              : renderSortHeader(
                                  "TL Approval",
                                  "teamLeadApproval",
                                )}
                            {!isAdminReadOnly && <th>Action</th>}
                          </>
                        ) : (
                          <>
                            {!isTeamLeadOwnRequestView &&
                              renderSortHeader(
                                "TL Approval",
                                "teamLeadApproval",
                              )}
                            {renderSortHeader(hrApprovalLabel, "hrApproval")}
                            {!isAdminReadOnly && <th>Action</th>}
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
                                  isLopLeave(request)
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
                            <td>{getDisplayLeaveType(request.leaveType)}</td>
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
                                  state={isTeamLeadOwnRequestView
                                    ? getTeamLeadOwnRequestHrApproval(request)
                                    : request.teamLeadApproval}
                                />
                              </td>
                              {!isAdminReadOnly && (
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
                            </>
                          )}
                          {kind !== "permission" &&
                            !isTeamLeadOwnRequestView && (
                              <td>
                                <ApprovalPill
                                  state={request.teamLeadApproval}
                                />
                              </td>
                            )}
                          {kind !== "permission" && (
                            <td>
                              <ApprovalPill
                                state={isTeamLeadOwnRequestView
                                  ? getTeamLeadOwnRequestHrApproval(request)
                                  : request.hrApproval}
                              />
                            </td>
                          )}
                          {kind !== "permission" && !isAdminReadOnly && (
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
                      (safePage - 1) * PAGE_SIZE + 1,
                      filteredRequests.length,
                    )}
                    –{Math.min(safePage * PAGE_SIZE, filteredRequests.length)} of{" "}
                    {filteredRequests.length}
                    {kind === "leave" ? " requests" : ""}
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
                ref={filterDrawerRef}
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
                      max={endDateFilter || undefined}
                      onChange={handleFilterStartDateChange}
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
                      min={startDateFilter || undefined}
                      onChange={handleFilterEndDateChange}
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
                          className="request-filter-drawer__lop-select"
                          value={lopFilter}
                          onChange={(event) => setLopFilter(event.target.value)}
                        >
                          <option value="" disabled hidden>
                            Select
                          </option>
                          <option value="LOP">LOP</option>
                          <option value="Non-LOP">Non-LOP</option>
                        </select>
                      </label>
                    </>
                  )}
                  {!isTeamLeadOwnRequestView && (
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
                      </select>
                    </label>
                  )}
                  {(kind === "leave" ||
                    kind === "wfh" ||
                    isTeamLeadOwnRequestView) && (
                    <label>
                      <span>{hrApprovalLabel}</span>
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
                {dateFilterError && (
                  <p className="request-filter-drawer__error" role="alert">
                    {dateFilterError}
                  </p>
                )}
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
                    Apply
                  </button>
                </div>
              </aside>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
