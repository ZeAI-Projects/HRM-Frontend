import { rowActivationProps } from "@/utils/rowActivation";
import { useEffect, useMemo, useRef, useState } from "react";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import type {
  EmployeeRequest,
  RequestKind,
} from "@/features/requests/types/request.types";
import type { SortDirection } from "@/utils/sorting";

const TEAM_MEMBERS = [
  { name: "Alex Johnson", id: "ZeAI042", manager: "Priya Nair" },
  { name: "Maya Chen", id: "ZeAI087", manager: "Priya Nair" },
  { name: "Sofia Williams", id: "EMP-1032", manager: "Priya Nair" },
  { name: "Sofia Williams", id: "ZeAI032", manager: "Priya Nair" },
  { name: "Ravi Patel", id: "ZeAI054", manager: "Priya Nair" },
  { name: "Maya Chen", id: "ZeAI087", manager: "Priya Nair" },
  { name: "Kanishka Sharma", id: "ZeAI011", manager: "Priya Nair" },
  { name: "Sofia Williams", id: "ZeAI032", manager: "Priya Nair" },
  { name: "Edward Marques", id: "ZeAI123", manager: "Priya Nair" },
  { name: "Alex Johnson", id: "ZeAI042", manager: "Priya Nair" },
];
const PERMISSION_TEAM_MEMBERS = [
  { name: "Alex Johnson", id: "ZeAI042" },
  { name: "Rahul Verma", id: "ZeAI087" },
  { name: "Alex Williams", id: "ZeAI032" },
  { name: "Sofia Williams", id: "ZeAI032" },
  { name: "Ravi Patel", id: "ZeAI054" },
  { name: "Rahul Chen", id: "ZeAI087" },
  { name: "Kanishka Sharma", id: "ZeAI011" },
  { name: "Mark Williams", id: "ZeAI032" },
  { name: "Edward Marques", id: "ZeAI123" },
  { name: "Alex Johnson", id: "ZeAI042" },
];
const WFH_TEAM_MEMBERS = [
  { name: "Alex Johnson", id: "ZeAI042" },
  { name: "Maya Chen", id: "ZeAI087" },
  { name: "Sofia Williams", id: "ZeAI032" },
  { name: "Sofia Williams", id: "ZeAI032" },
  { name: "Ravi Patel", id: "ZeAI054" },
  { name: "Maya Chen", id: "ZeAI087" },
  { name: "Kanishka Sharma", id: "ZeAI011" },
  { name: "Sofia Williams", id: "ZeAI032" },
  { name: "Edward Marques", id: "ZeAI123" },
  { name: "Alex Johnson", id: "ZeAI042" },
];
const PAGE_SIZE = 10;
type TeamRequestSortKey =
  | "employeeName"
  | "title"
  | "description"
  | "leaveType"
  | "startDate"
  | "endDate"
  | "startTime"
  | "hours"
  | "teamLeadApproval"
  | "hrApproval";

const LEAVE_REFERENCE_MOCKS: Record<string, Partial<EmployeeRequest>> = {
  "leave-1": { description: "Attend a family ceremony" },
  "leave-2": { description: "Doctor visit for check-up" },
  "leave-3": {
    description: "Manage an urgent matter",
    endDate: "2026-04-14",
  },
  "leave-5": {
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
  "leave-6": { status: "Pending", hrApproval: "Pending" },
  "leave-7": { description: "Provide care for a relative" },
  "leave-9": { description: "Attend a family ceremony" },
  "leave-10": {
    title: "Personal event",
    description: "Attend a family ceremony",
    startDate: "2026-09-23",
    endDate: "2026-09-23",
    leaveType: "Casual",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
};

const PERMISSION_REFERENCE_MOCKS: Record<string, Partial<EmployeeRequest>> = {
  "permission-1": {
    title: "Personal appointment",
    description: "Attend a personal appointment",
    startDate: "2026-07-20",
    startTime: "10:00",
    endTime: "11:00",
    hours: 1,
    status: "Approved",
    teamLeadApproval: "Approved",
  },
  "permission-2": {
    title: "Family commitment",
    description: "Attend a family commitment",
    startDate: "2026-07-18",
    startTime: "14:00",
    endTime: "16:00",
    hours: 2,
    status: "Approved",
    teamLeadApproval: "Approved",
  },
  "permission-3": {
    title: "Medical appointment",
    description: "Doctor consultation",
    startDate: "2026-07-12",
    startTime: "09:30",
    endTime: "10:30",
    hours: 1,
    status: "Rejected",
    teamLeadApproval: "Rejected",
  },
  "permission-4": {
    title: "Bank visit",
    description: "Visit the bank for account services",
    startDate: "2026-03-04",
    startTime: "09:30",
    endTime: "10:30",
    hours: 1,
    status: "Approved",
    teamLeadApproval: "Approved",
  },
  "permission-5": {
    title: "Early Log off",
    description: "Request to leave early for travel",
    startDate: "2026-02-08",
    startTime: "16:00",
    endTime: "17:30",
    hours: 1.5,
    status: "Pending",
    teamLeadApproval: "Pending",
  },
  "permission-6": {
    title: "Personal appointment",
    description: "Attend a personal appointment",
    startDate: "2026-01-20",
    startTime: "10:00",
    endTime: "11:00",
    hours: 1,
    status: "Approved",
    teamLeadApproval: "Approved",
  },
  "permission-7": {
    title: "Family commitment",
    description: "Attend a family commitment",
    startDate: "2026-01-18",
    startTime: "14:00",
    endTime: "16:00",
    hours: 2,
    status: "Pending",
    teamLeadApproval: "Pending",
  },
  "permission-8": {
    title: "Medical appointment",
    description: "Doctor consultation",
    startDate: "2025-12-27",
    startTime: "09:30",
    endTime: "10:30",
    hours: 1,
    status: "Approved",
    teamLeadApproval: "Approved",
  },
  "permission-9": {
    title: "Early Log off",
    description: "Request to leave early for travel",
    startDate: "2025-12-15",
    startTime: "16:00",
    endTime: "17:30",
    hours: 1.5,
    status: "Approved",
    teamLeadApproval: "Approved",
  },
  "permission-10": {
    title: "Bank visit",
    description: "Visit the bank for account services",
    startDate: "2025-11-01",
    startTime: "09:30",
    endTime: "10:30",
    hours: 1,
    status: "Pending",
    teamLeadApproval: "Pending",
  },
};

const WFH_REFERENCE_MOCKS: Record<string, Partial<EmployeeRequest>> = {
  "wfh-1": {
    title: "Personal appointment",
    description: "Attend a personal appointment in dental clinic",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Pending",
    teamLeadApproval: "Approved",
    hrApproval: "Pending",
    projectName: "Project Phoenix",
    contactNumber: "+91 98765 43210",
  },
  "wfh-2": {
    title: "Family commitment",
    description: "Attend a family function in hometown",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Approved",
  },
  "wfh-3": {
    title: "Medical appointment",
    description: "Doctor consult for full medical check up",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Rejected",
    teamLeadApproval: "Rejected",
    hrApproval: "Not sent",
  },
  "wfh-4": {
    title: "Bank visit",
    description: "Visit the bank for salary account linkage",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Approved",
  },
  "wfh-5": {
    title: "Early Log off",
    description: "Request to leave early to board flight",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
  "wfh-6": {
    title: "Personal appointment",
    description: "Attend a personal appointment in dental clinic",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Pending",
    teamLeadApproval: "Approved",
    hrApproval: "Pending",
  },
  "wfh-7": {
    title: "Family commitment",
    description: "Attend a family function in hometown",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
  "wfh-8": {
    title: "Medical appointment",
    description: "Doctor consult for full medical check up",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Approved",
  },
  "wfh-9": {
    title: "Early Log off",
    description: "Request to leave early to board flight",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Approved",
    teamLeadApproval: "Approved",
    hrApproval: "Approved",
  },
  "wfh-10": {
    title: "Bank visit",
    description: "Visit the bank for salary account linkage",
    startDate: "2026-07-20",
    endDate: "2026-07-20",
    status: "Pending",
    teamLeadApproval: "Pending",
    hrApproval: "Not sent",
  },
};

interface TeamRequestsViewProps {
  kind: RequestKind;
  requests: EmployeeRequest[];
  onView: (request: EmployeeRequest) => void;
}

function formatDate(value: string) {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value?: string) {
  if (!value) return "—";
  const [hour, minute] = value.split(":").map(Number);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${String(hour % 12 || 12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function offsetDate(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function TeamRequestsView({
  kind,
  requests,
  onView,
}: TeamRequestsViewProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [teamLeadStatus, setTeamLeadStatus] = useState("all");
  const [leaveType, setLeaveType] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{
    key: TeamRequestSortKey;
    direction: Exclude<SortDirection, null>;
  } | null>(null);
  const [decisions, setDecisions] = useState<
    Record<string, "Approved" | "Rejected">
  >({});
  const filterRef = useRef<HTMLDivElement>(null);
  const teamRequests = useMemo(() => {
    const singleEmployeeMock =
      requests.length > 0 &&
      requests.every(
        (request) => request.employeeId === requests[0].employeeId,
      );
    const referenceRows = singleEmployeeMock
      ? requests
          .filter((request) =>
            kind === "leave"
              ? /^leave-(?:[1-9]|10)$/.test(request.id)
              : kind === "permission"
                ? /^permission-(?:[1-9]|10)$/.test(request.id)
                : /^wfh-(?:[1-9]|10)$/.test(request.id),
          )
          .map((request) => ({
            ...request,
            ...(kind === "leave"
              ? LEAVE_REFERENCE_MOCKS[request.id]
              : kind === "permission"
                ? PERMISSION_REFERENCE_MOCKS[request.id]
                : WFH_REFERENCE_MOCKS[request.id]),
          }))
      : requests;
    const sourceRequests = singleEmployeeMock
      ? Array.from({ length: 9 }, (_, cycle) =>
          referenceRows.map((request) => ({
            ...request,
            id: `team-${cycle + 1}-${request.id}`,
            startDate: offsetDate(request.startDate, cycle * 14),
            endDate: offsetDate(request.endDate, cycle * 14),
          })),
        ).flat()
      : referenceRows;

    return sourceRequests.map((request, index) => {
      const member =
        kind === "permission"
          ? PERMISSION_TEAM_MEMBERS[index % PERMISSION_TEAM_MEMBERS.length]
          : kind === "wfh"
            ? WFH_TEAM_MEMBERS[index % WFH_TEAM_MEMBERS.length]
            : TEAM_MEMBERS[index % TEAM_MEMBERS.length];
      const decision = decisions[request.id];
      return {
        ...request,
        employeeName: member.name,
        employeeId: member.id,
        managerName:
          kind === "leave"
            ? TEAM_MEMBERS[index % TEAM_MEMBERS.length].manager
            : kind === "wfh"
              ? "Alex Martin"
              : "Priya Nair",
        managerId: kind === "wfh" ? "ZeAI003" : "ZeAI115",
        ...(decision
          ? {
              status: decision,
              ...(kind === "permission"
                ? { teamLeadApproval: decision }
                : { hrApproval: decision }),
            }
          : {}),
      };
    });
  }, [decisions, kind, requests]);
  const filteredRequests = teamRequests.filter((request) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      `${request.employeeName} ${request.employeeId} ${request.title} ${request.description}`
        .toLowerCase()
        .includes(query);
    const approval =
      kind === "permission" ? request.teamLeadApproval : request.hrApproval;
    return (
      matchesSearch &&
      (status === "all" || approval === status) &&
      (kind === "permission" ||
        teamLeadStatus === "all" ||
        request.teamLeadApproval === teamLeadStatus) &&
      (!startDate || request.startDate >= startDate) &&
      (!endDate || request.startDate <= endDate) &&
      (leaveType === "all" || request.leaveType === leaveType)
    );
  });
  const sortedRequests = useMemo(() => {
    if (!sort) return filteredRequests;
    const multiplier = sort.direction === "ascending" ? 1 : -1;
    return [...filteredRequests].sort(
      (left, right) =>
        String(left[sort.key] ?? "").localeCompare(
          String(right[sort.key] ?? ""),
          undefined,
          { numeric: true, sensitivity: "base" },
        ) * multiplier,
    );
  }, [filteredRequests, sort]);
  const getApproval = (request: EmployeeRequest) =>
    kind === "permission" ? request.teamLeadApproval : request.hrApproval;
  const metricRequests =
    kind !== "leave" && teamRequests.length > PAGE_SIZE
      ? teamRequests.slice(0, PAGE_SIZE)
      : teamRequests;
  const pending = metricRequests.filter((request) =>
    ["Pending", "Not sent"].includes(getApproval(request)),
  ).length;
  const approved = metricRequests.filter(
    (request) => getApproval(request) === "Approved",
  ).length;
  const rejected = metricRequests.filter(
    (request) => getApproval(request) === "Rejected",
  ).length;
  const pageCount = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE));
  const visibleRequests = sortedRequests.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    if (!filterOpen) return;
    function closeOnOutside(event: PointerEvent) {
      if (!filterRef.current?.contains(event.target as Node))
        setFilterOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [filterOpen]);

  function decide(request: EmployeeRequest, decision: "Approved" | "Rejected") {
    setDecisions((current) => ({ ...current, [request.id]: decision }));
  }

  function isActionDisabled(request: EmployeeRequest) {
    const approval = getApproval(request);
    const teamLeadHasApproved =
      kind === "permission" || request.teamLeadApproval === "Approved";
    return (
      !teamLeadHasApproved || approval === "Approved" || approval === "Rejected"
    );
  }

  function renderSortHeader(label: string, key: TeamRequestSortKey) {
    return (
      <SortableTableHeader
        label={label}
        direction={sort?.key === key ? sort.direction : null}
        onSort={() => {
          setPage(1);
          setSort((current) => ({
            key,
            direction:
              current?.key === key && current.direction === "ascending"
                ? "descending"
                : "ascending",
          }));
        }}
      />
    );
  }

  return (
    <section className="team-requests" aria-label={`Team ${kind} requests`}>
      <div className="team-requests__summary">
        <article className="team-requests__metric card">
          <span
            className="team-requests__metric-icon is-purple"
            aria-hidden="true"
          >
            ＋
          </span>
          <div>
            <span>Total Requests</span>
            <small>
              {kind === "leave"
                ? "Team leave requests"
                : kind === "permission"
                  ? "Team permission requests"
                  : "Team WFH requests"}
            </small>
          </div>
          <strong>{metricRequests.length}</strong>
        </article>
        <article className="team-requests__metric card">
          <span
            className="team-requests__metric-icon is-green"
            aria-hidden="true"
          >
            ✓
          </span>
          <div>
            <span>Approved</span>
            <small>
              Approved at {kind === "permission" ? "Team Lead" : "HR"}
            </small>
          </div>
          <strong className="is-approved">{approved}</strong>
        </article>
        <article className="team-requests__metric card">
          <span
            className="team-requests__metric-icon is-red"
            aria-hidden="true"
          >
            ×
          </span>
          <div>
            <span>Rejected</span>
            <small>
              Rejected at {kind === "permission" ? "Team Lead" : "HR"}
            </small>
          </div>
          <strong className="is-rejected">{rejected}</strong>
        </article>
        <article className="team-requests__metric card">
          <span
            className="team-requests__metric-icon is-amber"
            aria-hidden="true"
          >
            ◷
          </span>
          <div>
            <span>Pending</span>
            <small>
              Awaiting {kind === "permission" ? "Team Lead" : "HR"} action
            </small>
          </div>
          <strong className="is-pending">{pending}</strong>
        </article>
      </div>
      <div className="team-requests__panel card">
        <header>
          <div>
            <h2>
              {kind === "leave"
                ? "Team Leaves"
                : kind === "permission"
                  ? "Team Permissions"
                  : "WFH Requests"}
            </h2>
            <p>
              10 requests per page · review{" "}
                {kind === "leave"
                  ? "leave dates"
                  : kind === "permission"
                    ? "permission dates"
                    : "WFH dates"} and
              approval progress
            </p>
          </div>
          <div className="team-requests__filters">
            <label className="team-requests__search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m16.5 16.5 4 4" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={`Search by employee name, id and description`}
                aria-label="Search team requests"
              />
            </label>
            <div className="team-requests__filter-control" ref={filterRef}>
              <button
                type="button"
                className="team-requests__filter-button"
                aria-label="Filter team requests"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((open) => !open)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6h16M7 12h10m-7 6h4" />
                </svg>
              </button>
              {filterOpen && (
                <div
                  className={`team-requests__filter-popover${kind === "permission" ? " is-permission" : kind === "wfh" ? " is-wfh" : " is-leave"}`}
                >
                  <div className="team-requests__filter-heading">
                    <h3>Filter</h3>
                    <button
                      type="button"
                      aria-label="Close filters"
                      onClick={() => setFilterOpen(false)}
                    >
                      ×
                    </button>
                  </div>
                  {(kind === "permission" || kind === "leave" || kind === "wfh") && (
                    <div className="team-requests__filter-date-range">
                      <label>
                        <span>{kind === "leave" ? "Leave From" : "Start Date"}</span>
                        <DateFilterInput
                          value={startDate}
                          ariaLabel={kind === "leave" ? "Leave from" : "Start date"}
                          onChange={(value) => {
                            setStartDate(value);
                            setPage(1);
                          }}
                        />
                      </label>
                      <label>
                        <span>{kind === "leave" ? "Leave To" : "End Date"}</span>
                        <DateFilterInput
                          value={endDate}
                          ariaLabel={kind === "leave" ? "Leave to" : "End date"}
                          onChange={(value) => {
                            setEndDate(value);
                            setPage(1);
                          }}
                        />
                      </label>
                    </div>
                  )}
                  {kind === "leave" && (
                    <div className="team-requests__filter-leave-grid">
                      <label>
                        <span>Leave Type</span>
                        <select
                          value={leaveType}
                          onChange={(event) => {
                            setLeaveType(event.target.value);
                            setPage(1);
                          }}
                        >
                          <option value="all">Select</option>
                          <option value="Casual">Casual</option>
                          <option value="Sick">Sick</option>
                          <option value="Earned">Earned</option>
                          <option value="Marriage">Marriage</option>
                          <option value="Paternity">Paternity</option>
                          <option value="Maternity">Maternity</option>
                          <option value="LOP">LOP</option>
                        </select>
                      </label>
                      <label>
                        <span>TL Approval</span>
                        <select
                          value={teamLeadStatus}
                          onChange={(event) => {
                            setTeamLeadStatus(event.target.value);
                            setPage(1);
                          }}
                        >
                          <option value="all">Select</option>
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </label>
                      <label>
                        <span>HR Approval</span>
                        <select
                          value={status}
                          onChange={(event) => {
                            setStatus(event.target.value);
                            setPage(1);
                          }}
                        >
                          <option value="all">Select</option>
                          <option value="Pending">Pending</option>
                          <option value="Not sent">Not sent</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </label>
                    </div>
                  )}
                  {kind === "permission" && (
                    <label>
                      <span>TL Approval</span>
                      <select
                        value={status}
                        onChange={(event) => {
                          setStatus(event.target.value);
                          setPage(1);
                        }}
                      >
                        <option value="all">Select</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </label>
                  )}
                  {kind === "wfh" && (
                    <div className="team-requests__filter-leave-grid">
                      <label>
                        <span>TL Approval</span>
                        <select value={teamLeadStatus} onChange={(event) => setTeamLeadStatus(event.target.value)}>
                          <option value="all">Select</option>
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </label>
                      <label>
                        <span>HR Approval</span>
                        <select value={status} onChange={(event) => setStatus(event.target.value)}>
                          <option value="all">Select</option>
                          <option value="Pending">Pending</option>
                          <option value="Not sent">Not sent</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </label>
                    </div>
                  )}
                  <footer>
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("all");
                        setTeamLeadStatus("all");
                        setLeaveType("all");
                        setStartDate("");
                        setEndDate("");
                        setPage(1);
                      }}
                    >
                      Clear
                    </button>
                    <button type="button" onClick={() => setFilterOpen(false)}>
                      Apply
                    </button>
                  </footer>
                </div>
              )}
            </div>
          </div>
        </header>
        {filteredRequests.length ? (
          <>
            <div className="team-requests__table-wrap">
              <table>
                <thead>
                  <tr>
                    {renderSortHeader("Employee", "employeeName")}
                    {renderSortHeader(
                      kind === "leave"
                        ? "Leave Title"
                        : kind === "permission"
                          ? "Permission Title"
                          : "Request Title",
                      "title",
                    )}
                    {renderSortHeader("Description", "description")}
                    {kind === "leave" &&
                      renderSortHeader("Leave Type", "leaveType")}
                    {renderSortHeader(
                      kind === "leave" ? "From" : "Start Date",
                      "startDate",
                    )}
                    {kind !== "permission" &&
                      renderSortHeader(kind === "leave" ? "To" : "End Date", "endDate")}
                    {kind === "permission" && (
                      <>
                        {renderSortHeader("Time", "startTime")}
                        {renderSortHeader("Duration", "hours")}
                      </>
                    )}
                    {kind !== "permission" &&
                      renderSortHeader("TL Approval", "teamLeadApproval")}
                    {renderSortHeader(
                      kind === "permission" ? "TL Approval" : "HR Approval",
                      kind === "permission" ? "teamLeadApproval" : "hrApproval",
                    )}
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRequests.map((request) => (
                    <tr key={request.id} {...rowActivationProps(() => onView(request), `View ${request.title} details`)}>
                      <td>
                        <button
                          type="button"
                          className="team-requests__employee-link"
                          onClick={() => onView(request)}
                        >
                          {request.employeeName}
                        </button>
                        <small>{request.employeeId}</small>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="team-requests__title-link"
                          onClick={() => onView(request)}
                        >
                          {request.title}
                        </button>
                      </td>
                      <td className="team-requests__description">
                        {request.description}
                      </td>
                      {kind === "leave" && <td>{request.leaveType || "—"}</td>}
                      <td>{formatDate(request.startDate)}</td>
                      {kind !== "permission" && (
                        <td>{formatDate(request.endDate)}</td>
                      )}
                      {kind === "permission" && (
                        <>
                          <td>
                            {formatTime(request.startTime)}
                            {request.endTime ? `–${formatTime(request.endTime)}` : ""}
                          </td>
                          <td>{request.hours ?? "—"} h</td>
                        </>
                      )}
                      {kind !== "permission" && (
                        <td>
                          <span
                            className={`request-status request-status--${request.teamLeadApproval.toLowerCase().replaceAll(" ", "-")}`}
                          >
                            {request.teamLeadApproval}
                          </span>
                        </td>
                      )}
                      <td>
                        <span
                          className={`request-status request-status--${(kind === "permission" ? request.teamLeadApproval : request.hrApproval).toLowerCase().replaceAll(" ", "-")}`}
                        >
                          {kind === "permission"
                            ? request.teamLeadApproval
                            : request.hrApproval}
                        </span>
                      </td>
                      <td>
                        <div className="team-requests__row-actions">
                          <button
                            type="button"
                            className="is-approve"
                            aria-label={`Approve ${request.title}`}
                            onClick={() => decide(request, "Approved")}
                            disabled={kind === "permission" || isActionDisabled(request)}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="m4 12 5 5L20 6" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            className="is-reject"
                            aria-label={`Reject ${request.title}`}
                            onClick={() => decide(request, "Rejected")}
                            disabled={kind === "permission" || isActionDisabled(request)}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="m6 6 12 12M18 6 6 18" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <footer className="requests-pagination team-requests__pagination">
              <span>
                Showing{" "}
                {filteredRequests.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
                {Math.min(page * PAGE_SIZE, filteredRequests.length)} of{" "}
                {filteredRequests.length} requests
              </span>
              <PaginationControls
                page={page}
                pageCount={pageCount}
                onPageChange={setPage}
              />
            </footer>
          </>
        ) : (
          <p className="team-requests__empty">
            No team requests match these filters.
          </p>
        )}
      </div>
    </section>
  );
}
