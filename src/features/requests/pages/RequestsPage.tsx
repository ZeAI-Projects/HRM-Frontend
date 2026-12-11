import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon, CalendarIcon, ClockIcon, EditIcon, PlusIcon, TrashIcon } from "@/assets/icons";
import DateInput from "@/components/common/DateInput";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { requestService } from "@/features/requests/services/requestService";
import type {
  ApprovalState,
  EmployeeRequest,
  RequestKind,
  RequestStatus,
} from "@/features/requests/types/request.types";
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
    description: "Track your work from home days and manage requests",
    listTitle: "WFH Requests",
    requestRoute: ROUTES.WFH_REQUEST,
  },
};

const LEAVE_BALANCES = [
  { name: "Casual Leave", total: 5, used: 2, available: 3 },
  { name: "Sick Leave", total: 3, used: 1, available: 2 },
];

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

function RequestStatusPill({ status }: { status: RequestStatus }) {
  return (
    <span className={`request-status request-status--${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

export function RequestsPage({ kind }: RequestsPageProps) {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<EmployeeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [teamLeadFilter, setTeamLeadFilter] = useState("all");
  const [hrFilter, setHrFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<EmployeeRequest | null>(null);
  const [deleteRequest, setDeleteRequest] = useState<EmployeeRequest | null>(null);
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
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesSearch =
        !normalizedSearch ||
        `${request.title} ${request.description} ${request.projectName}`
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesStatus =
        statusFilter === "all" || request.status === statusFilter;
      const matchesType =
        typeFilter === "all" ||
        request.leaveType?.toLowerCase() === typeFilter.toLowerCase();
      const matchesTeamLead =
        teamLeadFilter === "all" || request.teamLeadApproval === teamLeadFilter;
      const matchesHr =
        hrFilter === "all" || request.hrApproval === hrFilter;
      const matchesStartDate =
        !startDateFilter || request.startDate >= startDateFilter;
      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesTeamLead &&
        matchesHr &&
        matchesStartDate
      );
    });
  }, [requests, search, statusFilter, typeFilter, teamLeadFilter, hrFilter, startDateFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE));
  const visibleRequests = filteredRequests.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  function openDetails(request: EmployeeRequest) {
    setSelectedRequest(request);
  }

  async function cancelSelectedRequest() {
    if (!selectedRequest) return;
    try {
      setSelectedRequest(await requestService.cancelRequest(selectedRequest.id));
      await loadRequests();
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not cancel this request.");
    }
  }

  function clearFilters() {
    setStatusFilter("all");
    setTypeFilter("all");
    setTeamLeadFilter("all");
    setHrFilter("all");
    setStartDateFilter("");
    setPage(1);
  }

  return (
    <div className="requests-page">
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
            <article className="request-balance card" key={balance.name}>
              <div className="request-balance__top">
                <span className="request-balance__icon" aria-hidden="true">
                  <CalendarIcon />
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
              <div className="request-balance__track">
                <div
                  className="request-balance__fill"
                  style={{ width: `${(balance.used / balance.total) * 100}%` }}
                />
              </div>
              <div className="request-balance__meta">
                {balance.total} days total / {balance.used} used
              </div>
            </article>
          ))}
        </section>
      ) : kind === "permission" ? (
        <section
          className="request-summary-grid"
          aria-label={`${details.title} balance summary`}
        >
          <article className="request-summary-card card">
            <span className="request-summary-card__icon" aria-hidden="true">
              <ClockIcon />
            </span>
            <div>
              <h2>
                {kind === "permission"
                  ? "Available Permission Hours"
                  : "WFH days taken"}
              </h2>
              <p>
                {kind === "permission"
                  ? "Configured monthly allowance"
                  : "Approved work from home"}
              </p>
            </div>
            <strong>{kind === "permission" ? "5 hrs" : "1 day"}</strong>
          </article>
          <article className="request-summary-card request-summary-card--used card">
            <span className="request-summary-card__icon" aria-hidden="true">
              <CalendarIcon />
            </span>
            <div>
              <h2>
                {kind === "permission"
                  ? "Permission Used"
                  : "Requests in review"}
              </h2>
              <p>
                {kind === "permission"
                  ? "Approved this month"
                  : "Waiting for manager approval"}
              </p>
            </div>
            <strong>
              {kind === "permission"
                ? "1 hr"
                : requests.filter((item) => item.status === "Pending").length}
            </strong>
          </article>
        </section>
      ) : null}

      <section className="requests-panel card" aria-label={details.listTitle}>
        <div className="requests-panel__heading">
          <div>
            <h2>{details.listTitle}</h2>
            <p>Track your requests and approval status</p>
          </div>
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
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder={
                kind === "leave"
                  ? "Search by leave title or description"
                  : kind === "permission"
                    ? "Search by permission title or description"
                    : "Search by WFH title or description"
              }
            />
          </label>
          <button
            type="button"
            className="requests-filter-btn"
            onClick={() => setFilterOpen(true)}
            aria-label="Filter requests"
            title="Filter"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 5h16M7 12h10M10 19h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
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
                    ) : (
                      <th>{kind === "permission" ? "Date & time" : "Dates"}</th>
                    )}
                    {kind === "permission" ? (
                      <>
                        <th>Time From</th>
                        <th>Time To</th>
                        <th>Duration</th>
                        <th>Status</th>
                        <th>Details</th>
                      </>
                    ) : (
                      <>
                        <th>TL Approval</th>
                        <th>HR Approval</th>
                        {kind !== "leave" && <th>Status</th>}
                        <th>Action</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibleRequests.map((request) => (
                    <tr key={request.id}>
                      <td className="requests-table__title">
                        {kind === "leave" && (
                          <span
                            className={`requests-table__lop-dot ${
                              request.leaveType === "LOP"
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
                      {kind === "leave" && <td>{request.leaveType ?? "—"}</td>}
                      {kind === "leave" ? (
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
                          <td><RequestStatusPill status={request.status} /></td>
                          <td>
                            <button
                              type="button"
                              className="requests-view-btn"
                              onClick={() => openDetails(request)}
                              aria-label={`View details for ${request.title}`}
                            >
                              View
                            </button>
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
                      {kind !== "permission" && kind !== "leave" && (
                        <td>
                          <RequestStatusPill status={request.status} />
                        </td>
                      )}
                      {kind !== "permission" && (
                        <td>
                          <div className="request-action-icons">
                            <button
                              type="button"
                              className="request-action-icon request-action-icon--edit"
                              onClick={() => {
                                if (kind === "leave") navigate(ROUTES.LEAVES_REQUEST);
                                else if (kind === "wfh") navigate(ROUTES.WFH_REQUEST);
                              }}
                              aria-label={`Edit ${request.title}`}
                            >
                              <EditIcon />
                            </button>
                            <button
                              type="button"
                              className="request-action-icon request-action-icon--delete"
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
                {filteredRequests.length}{kind === "leave" ? " requests" : ""}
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
                  className="btn-secondary"
                  disabled={page === 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </button>
                <span aria-live="polite">
                  Page {page} of {pageCount}
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={page === pageCount}
                  onClick={() =>
                    setPage((current) => Math.min(pageCount, current + 1))
                  }
                >
                  Next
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
      </section>

      {filterOpen && (
        <aside className="request-filter-drawer" role="dialog" aria-label="Filter requests">
          <div className="request-filter-drawer__head">
            <h2>Filter</h2>
            <button type="button" onClick={() => setFilterOpen(false)} aria-label="Close filter">×</button>
          </div>
          <label>
            <span>Start Date</span>
            <DateInput type="date" value={startDateFilter} onChange={(event) => setStartDateFilter(event.target.value)} />
          </label>
          {kind === "leave" && (
            <label>
              <span>Leave Type</span>
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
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
          )}
          {kind !== "permission" && (
            <label>
              <span>TL Approval</span>
              <select value={teamLeadFilter} onChange={(event) => setTeamLeadFilter(event.target.value)}>
                <option value="all">Select</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Not sent">Not sent</option>
              </select>
            </label>
          )}
          {kind !== "permission" && (
            <label>
              <span>HR Approval</span>
              <select value={hrFilter} onChange={(event) => setHrFilter(event.target.value)}>
                <option value="all">Select</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Not sent">Not sent</option>
              </select>
            </label>
          )}
          <label>
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">Select</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </label>
          <div className="request-filter-drawer__actions">
            <button type="button" className="btn-secondary" onClick={clearFilters}>Clear</button>
            <button type="button" className="btn-primary" onClick={() => { setPage(1); setFilterOpen(false); }}>Apply Filter</button>
          </div>
        </aside>
      )}

      {selectedRequest && (
        <aside className="request-detail-drawer" role="dialog" aria-modal="true" aria-label="Request details">
          <div className="request-detail-drawer__head">
            <div>
              <span>{selectedRequest.kind.toUpperCase()} REQUEST</span>
              <h2>{selectedRequest.title}</h2>
              <p>{selectedRequest.description}</p>
            </div>
            <button type="button" onClick={() => setSelectedRequest(null)} aria-label="Close request details">×</button>
          </div>
          <dl className="request-detail-drawer__body">
            <div><dt>Employee Name</dt><dd>{selectedRequest.employeeName}</dd></div>
            <div><dt>Employee ID</dt><dd>{selectedRequest.employeeId}</dd></div>
            <div><dt>Project Name</dt><dd>{selectedRequest.projectName}</dd></div>
            {selectedRequest.leaveType && <div><dt>Leave Type</dt><dd>{selectedRequest.leaveType}</dd></div>}
            <div><dt>Start Date</dt><dd>{formatDate(selectedRequest.startDate)}</dd></div>
            <div><dt>End Date</dt><dd>{formatDate(selectedRequest.endDate)}</dd></div>
            {selectedRequest.hours !== undefined && <div><dt>Time</dt><dd>{selectedRequest.startTime} - {selectedRequest.endTime}</dd></div>}
            {selectedRequest.hours !== undefined && <div><dt>Duration</dt><dd>{selectedRequest.hours} h</dd></div>}
            <div><dt>TL Approval</dt><dd>{selectedRequest.teamLeadApproval}</dd></div>
            <div><dt>HR Approval</dt><dd>{selectedRequest.hrApproval}</dd></div>
            <div><dt>Status</dt><dd>{selectedRequest.status}</dd></div>
          </dl>
          {selectedRequest.status === "Pending" && (
            <button type="button" className="btn-danger-soft request-detail-drawer__cancel" onClick={() => void cancelSelectedRequest()}>
              Cancel Request
            </button>
          )}
        </aside>
      )}

      {deleteRequest && (
        <div className="request-modal-backdrop">
          <section className="request-modal card" role="dialog" aria-modal="true" aria-labelledby="delete-request-title">
            <span className="request-modal__icon request-modal__icon--confirm" aria-hidden="true">!</span>
            <h2 id="delete-request-title">Delete request?</h2>
            <p>Are you sure you want to delete this request?</p>
            <div className="request-modal__actions">
              <button type="button" className="btn-secondary" onClick={() => setDeleteRequest(null)}>Cancel</button>
              <button
                type="button"
                className="btn-danger-soft"
                onClick={async () => {
                  try {
                    await requestService.cancelRequest(deleteRequest.id);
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
