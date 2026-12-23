import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { CloseIcon } from "@/assets/icons";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { teamOffboardingRequestPath } from "@/constants/routes";
import { getDashboardRouteForRole } from "@/features/authentication/roles";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { rowActivationProps } from "@/utils/rowActivation";
import { offboardingService } from "@/features/offboarding/services/offboardingService";
import type {
  TeamOffboardingRequest,
  TeamOffboardingStatus,
} from "@/features/offboarding/types/offboarding.types";
import { formatShortDate } from "@/features/hrManager/offboarding/offboardingFormat";
import "@/features/offboarding/pages/OffboardingRequestPage.css";
import "./TeamOffboarding.css";

const PAGE_SIZE = 10;
const STATUSES: TeamOffboardingStatus[] = [
  "Offboarded",
  "Notice Period",
  "Revoked",
];

interface Filters {
  startDate: string;
  endDate: string;
  status: string;
  role: string;
  domain: string;
}

const EMPTY_FILTERS: Filters = {
  startDate: "",
  endDate: "",
  status: "",
  role: "",
  domain: "",
};

function unique(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}

export function TeamOffboardingStatusPill({
  status,
}: {
  status: TeamOffboardingStatus;
}) {
  const modifier = status.toLowerCase().replace(/\s+/g, "-");
  return (
    <span className={`team-offboarding-status team-offboarding-status--${modifier}`}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}

function TeamOffboardingDeleteIcon() {
  return (
    <svg width="27" height="27" viewBox="0 0 27 27" fill="none" aria-hidden="true">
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

export function TeamOffboardingPage({
  tabs,
  readOnly = false,
}: {
  tabs?: ReactNode;
  readOnly?: boolean;
}) {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const [requests, setRequests] = useState<TeamOffboardingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [draftFilters, setDraftFilters] = useState<Filters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<TeamOffboardingRequest | null>(null);
  const [page, setPage] = useState(1);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    offboardingService.listTeamRequests().then((data) => {
      if (!active) return;
      setRequests(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!filterOpen) return undefined;
    function closeOnOutsideClick(event: MouseEvent) {
      if (!filterRef.current?.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filterOpen]);

  const roleOptions = useMemo(() => unique(requests.map((r) => r.role)), [requests]);
  const domainOptions = useMemo(() => unique(requests.map((r) => r.domain)), [requests]);

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((request) => {
      if (
        term &&
        ![request.employeeName, request.employeeId, request.domain, request.role].some(
          (field) => field.toLowerCase().includes(term),
        )
      ) {
        return false;
      }
      if (filters.startDate && request.requestDate < filters.startDate) return false;
      if (filters.endDate && request.requestDate > filters.endDate) return false;
      if (filters.status && request.status !== filters.status) return false;
      if (filters.role && request.role !== filters.role) return false;
      if (filters.domain && request.domain !== filters.domain) return false;
      return true;
    });
  }, [requests, searchTerm, filters]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const first = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const last = Math.min(currentPage * PAGE_SIZE, filtered.length);
  const hasActiveFilters = Object.values(filters).some(Boolean);

  function openRequest(request: TeamOffboardingRequest) {
    navigate(teamOffboardingRequestPath(request.id));
  }

  function toggleFilter() {
    if (!filterOpen) setDraftFilters(filters);
    setFilterOpen((open) => !open);
  }

  function updateDraft<K extends keyof Filters>(key: K, value: Filters[K]) {
    setDraftFilters((current) => ({ ...current, [key]: value }));
  }

  function applyFilters() {
    setFilters(draftFilters);
    setPage(1);
    setFilterOpen(false);
  }

  function clearFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  async function confirmDeleteRequest() {
    if (!pendingDelete) return;
    await offboardingService.deleteTeamRequest(pendingDelete.id);
    setRequests((current) => current.filter((item) => item.id !== pendingDelete.id));
    setPendingDelete(null);
  }

  return (
    <div className="offboarding-request-page">
      <header className="offboarding-request-heading">
        <PageBackButton onClick={() => navigate(getDashboardRouteForRole(user.demoRole))} />
        <div>
          <h1>Team Offboarding</h1>
          <p>Review and respond to your team's offboarding requests.</p>
        </div>
      </header>

      {tabs}

      <section className="team-offboarding card" aria-labelledby="team-offboarding-title">
        <header className="team-offboarding__header">
          <div>
            <h2 id="team-offboarding-title">Team Offboarding Requests</h2>
            <p>{PAGE_SIZE} records per page · Historical Team Offboarding records</p>
          </div>
          <div className="team-offboarding__tools">
            <label className="team-offboarding__search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.2 4.2" />
              </svg>
              <input
                type="search"
                aria-label="Search team offboarding requests"
                placeholder="Search by Name, ID, domain, role"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setPage(1);
                }}
              />
            </label>
            <div className="team-offboarding__filter" ref={filterRef}>
              <button
                type="button"
                className={`team-offboarding__filter-button${hasActiveFilters ? " has-filters" : ""}`}
                aria-label="Filter team offboarding requests"
                aria-expanded={filterOpen}
                aria-haspopup="dialog"
                onClick={toggleFilter}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 7h16M7 12h10M10 17h4" />
                </svg>
              </button>
              {filterOpen && (
                <section
                  className="team-offboarding-filter"
                  role="dialog"
                  aria-label="Filter team offboarding requests"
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
                  <div className="team-offboarding-filter__grid">
                    <div>
                      <span>Start Date</span>
                      <DateFilterInput
                        ariaLabel="Start date"
                        value={draftFilters.startDate}
                        onChange={(value) => updateDraft("startDate", value)}
                      />
                    </div>
                    <div>
                      <span>End Date</span>
                      <DateFilterInput
                        ariaLabel="End date"
                        value={draftFilters.endDate}
                        onChange={(value) => updateDraft("endDate", value)}
                      />
                    </div>
                    <label>
                      <span>Status</span>
                      <select
                        value={draftFilters.status}
                        onChange={(event) => updateDraft("status", event.target.value)}
                      >
                        <option value="">All</option>
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Role</span>
                      <select
                        value={draftFilters.role}
                        onChange={(event) => updateDraft("role", event.target.value)}
                      >
                        <option value="">All</option>
                        {roleOptions.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Domain</span>
                      <select
                        value={draftFilters.domain}
                        onChange={(event) => updateDraft("domain", event.target.value)}
                      >
                        <option value="">All</option>
                        {domainOptions.map((domain) => (
                          <option key={domain} value={domain}>
                            {domain}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <footer>
                    <button type="button" className="is-clear" onClick={clearFilters}>
                      Clear
                    </button>
                    <button type="button" className="is-apply" onClick={applyFilters}>
                      Apply
                    </button>
                  </footer>
                </section>
              )}
            </div>
          </div>
        </header>

        <div className="team-offboarding__table-wrap">
          <table className="team-offboarding__table">
            <thead>
              <tr>
                <th scope="col">Employee ID</th>
                <th scope="col">Employee Name</th>
                <th scope="col">Domain</th>
                <th scope="col">Role</th>
                <th scope="col">Request Date</th>
                <th scope="col">Proposed Last Day</th>
                <th scope="col" className="is-center">Status</th>
                {!readOnly && <th scope="col" className="is-center">Action</th>}
              </tr>
            </thead>
            <tbody>
              {visible.map((request) => (
                <tr
                  key={request.id}
                  {...rowActivationProps(
                    () => openRequest(request),
                    `View offboarding request of ${request.employeeName}`,
                  )}
                >
                  <td className="is-strong">{request.employeeId}</td>
                  <td className="is-strong">{request.employeeName}</td>
                  <td>{request.domain}</td>
                  <td>{request.role}</td>
                  <td>{formatShortDate(request.requestDate)}</td>
                  <td>{formatShortDate(request.proposedLastWorkingDay)}</td>
                  <td className="is-center">
                    <TeamOffboardingStatusPill status={request.status} />
                  </td>
                  {!readOnly && (
                    <td className="is-center">
                      <button
                        type="button"
                        className="team-offboarding-delete-btn"
                        aria-label={`Delete offboarding request for ${request.employeeName}`}
                        title="Delete request"
                        onClick={(event) => {
                          event.stopPropagation();
                          setPendingDelete(request);
                        }}
                      >
                        <TeamOffboardingDeleteIcon />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && visible.length === 0 && (
            <p className="team-offboarding__empty">
              No offboarding requests match your search or filters.
            </p>
          )}
          {loading && <p className="team-offboarding__empty">Loading requests…</p>}
        </div>

        <footer className="team-offboarding__footer">
          <p>
            Showing {first}–{last} of {filtered.length} team requests
          </p>
          <PaginationControls
            page={currentPage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </footer>
      </section>

      {!readOnly && pendingDelete && (
        <div
          className="offboarding-confirmation-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPendingDelete(null);
          }}
        >
          <section
            className="offboarding-confirmation-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="team-offboarding-delete-title"
          >
            <span className="offboarding-confirmation-dialog__icon" aria-hidden="true">
              <i />
            </span>
            <h2 id="team-offboarding-delete-title">Delete offboarding request?</h2>
            <p>
              Remove the offboarding record for {pendingDelete.employeeName} (
              {pendingDelete.employeeId})? This action cannot be undone.
            </p>
            <div className="offboarding-confirmation-dialog__actions">
              <button type="button" onClick={() => setPendingDelete(null)}>
                Cancel
              </button>
              <button type="button" onClick={confirmDeleteRequest}>
                Delete
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
