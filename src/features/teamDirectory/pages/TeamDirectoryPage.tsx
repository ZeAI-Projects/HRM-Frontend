import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { DirectoryFilterPopover } from "@/features/teamDirectory/components/DirectoryFilterPopover";
import { DirectoryTable } from "@/features/teamDirectory/components/DirectoryTable";
import { teamDirectoryService } from "@/features/teamDirectory/services/teamDirectoryService";
import { MyProfilePage } from "@/features/profile";
import { MOCK_PROFILE } from "@/features/profile/services/mockProfileData";
import type {
  TeamDirectoryEmployee,
  TeamDirectoryFilters,
  TeamDirectorySortKey,
} from "@/features/teamDirectory/types/teamDirectory.types";
import "./TeamDirectoryPage.css";

const EMPTY_FILTERS: TeamDirectoryFilters = {
  project: [],
  attendance: "",
  feedback: "",
};
const PAGE_SIZE = 10;

function createEmployeeProfile(employee: TeamDirectoryEmployee) {
  const idDigits = employee.id.match(/\d+/)?.[0] ?? "001";
  const phoneSuffix = idDigits.padStart(5, "0").slice(-5);
  const firstName = employee.name.split(" ")[0].toLowerCase();
  const personalEmail = `${employee.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`;
  const city = employee.location.split(",")[0];
  const mockPhone = `+91 98765 ${phoneSuffix}`;

  return {
    ...MOCK_PROFILE,
    identity: {
      ...MOCK_PROFILE.identity,
      name: employee.name,
      employeeId: employee.id,
      email: employee.email,
      designation: employee.jobTitle,
      location: employee.location,
      department: employee.department,
      domain: employee.department,
      manager: employee.reportsTo,
      joinedDate: employee.joined,
      phone: mockPhone,
      personalEmail,
      tenure: "Employee record",
    },
    personal: {
      ...MOCK_PROFILE.personal,
      fullName: employee.name,
      employeeId: employee.id,
      workEmail: employee.email,
      personalEmail,
      personalEmailDisplay: personalEmail,
      phone: mockPhone,
      residentialAddress: `24, Lake View Road, ${city}, India`,
      permanentAddress: `24, Lake View Road, ${city}, India`,
      emergencyContacts: [
        {
          name: `${employee.name.split(" ").slice(-1)[0]} Family Contact`,
          relationship: "Family",
          phone: `+91 87654 ${phoneSuffix}`,
          email: `${firstName}.family@gmail.com`,
        },
      ],
    },
    professional: {
      ...MOCK_PROFILE.professional,
      employeeId: employee.id,
      department: employee.department,
      designation: employee.jobTitle,
      workEmail: employee.email,
      reportingManager: employee.reportsTo,
      workLocation: employee.location.split(",")[0],
    },
  };
}

function SummaryIcon({ kind }: { kind: string }) {
  const paths: Record<string, ReactNode> = {
    resources: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19v-1.2a5.5 5.5 0 0 1 11 0V19zM16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.4V19h-4" />
      </>
    ),
    check: <path d="m5 12 4.5 4.5L19 7" />,
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="16" rx="2" />
        <path d="M7.5 3v4M16.5 3v4M3.5 10h17" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3.5 2" />
      </>
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[kind] ?? paths.resources}
    </svg>
  );
}

export function TeamDirectoryPage() {
  const navigate = useNavigate();
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const [employees, setEmployees] = useState<TeamDirectoryEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [draftFilters, setDraftFilters] =
    useState<TeamDirectoryFilters>(EMPTY_FILTERS);
  const [filters, setFilters] = useState<TeamDirectoryFilters>(EMPTY_FILTERS);
  const [sortKey, setSortKey] = useState<TeamDirectorySortKey | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [activeEmployee, setActiveEmployee] =
    useState<TeamDirectoryEmployee | null>(null);

  useEffect(() => {
    let active = true;
    teamDirectoryService.getEmployees().then((result) => {
      if (active) {
        setEmployees(result);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function closeFilters(event: PointerEvent) {
      const target = event.target as Node;
      if (
        filterPopoverRef.current &&
        !filterPopoverRef.current.contains(target) &&
        !filterTriggerRef.current?.contains(target)
      ) {
        setShowFilters(false);
      }
    }
    document.addEventListener("pointerdown", closeFilters);
    return () => document.removeEventListener("pointerdown", closeFilters);
  }, []);

  const filteredEmployees = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = employees.filter((employee) => {
      const matchesSearch =
        !normalizedQuery ||
        [
          employee.name,
          employee.id,
          employee.project,
          employee.projectGroup,
          employee.department,
          employee.email,
        ].some((value) => value.toLowerCase().includes(normalizedQuery));
      const matchesProject =
        !filters.project.length ||
        filters.project.includes(employee.projectGroup);
      const matchesAttendance =
        !filters.attendance || employee.attendance === filters.attendance;
      const matchesFeedback =
        !filters.feedback || employee.feedback === filters.feedback;
      return (
        matchesSearch && matchesProject && matchesAttendance && matchesFeedback
      );
    });
    if (!sortKey) return filtered;
    return filtered.sort((a, b) => {
      const left = a[sortKey];
      const right = b[sortKey];
      const result =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right));
      return sortDirection === "asc" ? result : -result;
    });
  }, [employees, filters, query, sortDirection, sortKey]);

  const pageCount = Math.max(
    1,
    Math.ceil(filteredEmployees.length / PAGE_SIZE),
  );
  const visibleEmployees = filteredEmployees.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );
  const presentCount = employees.filter(
    (employee) => employee.attendance === "Clocked",
  ).length;
  const leaveCount = employees.filter(
    (employee) => employee.attendance === "Leave",
  ).length;
  const notClockedCount = employees.filter(
    (employee) => employee.attendance === "Not Yet",
  ).length;

  function updateSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleSort(key: TeamDirectorySortKey) {
    if (sortKey === key)
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDirection("asc");
    }
  }

  function applyFilters() {
    setFilters(draftFilters);
    setPage(1);
    setShowFilters(false);
  }

  function clearFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  const pageButtons =
    pageCount <= 5
      ? Array.from({ length: pageCount }, (_, index) => index + 1)
      : Array.from(
          new Set(
            [1, page - 1, page, page + 1, pageCount].filter(
              (number) => number >= 1 && number <= pageCount,
            ),
          ),
        ).sort((a, b) => a - b);
  const selectedEmployeeProfile = useMemo(
    () => (activeEmployee ? createEmployeeProfile(activeEmployee) : null),
    [activeEmployee],
  );

  if (activeEmployee && selectedEmployeeProfile) {
    return (
      <MyProfilePage
        onBack={() => setActiveEmployee(null)}
        readOnly
        profileData={selectedEmployeeProfile}
      />
    );
  }

  return (
    <section
      className="team-directory-module"
      aria-labelledby="team-directory-heading"
    >
      <header className="directory-page-heading">
        <button
          type="button"
          className="directory-back"
          aria-label="Back to Dashboard"
          onClick={() => navigate(ROUTES.DASHBOARD)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 12H5m7 7-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 id="team-directory-heading">Team Directory</h1>
          <p>View and manage all employees across the organization.</p>
        </div>
      </header>

      <div className="directory-summary-grid">
        <article className="directory-summary-card">
          <span className="directory-summary-icon">
            <SummaryIcon kind="resources" />
          </span>
          <div>
            <small>TOTAL RESOURCES</small>
            <strong>{employees.length}</strong>
            <p>Assigned team members</p>
          </div>
        </article>
        <article className="directory-summary-card">
          <span className="directory-summary-icon directory-summary-icon--green">
            <SummaryIcon kind="check" />
          </span>
          <div>
            <small>PRESENT TODAY</small>
            <strong className="directory-summary-value--green">
              {presentCount}
            </strong>
            <p>Clocked in for the day</p>
          </div>
        </article>
        <article className="directory-summary-card">
          <span className="directory-summary-icon">
            <SummaryIcon kind="calendar" />
          </span>
          <div>
            <small>ON LEAVE</small>
            <strong>{leaveCount}</strong>
            <p>Approved leave today</p>
          </div>
        </article>
        <article className="directory-summary-card">
          <span className="directory-summary-icon directory-summary-icon--amber">
            <SummaryIcon kind="clock" />
          </span>
          <div>
            <small>NOT CLOCKED IN</small>
            <strong className="directory-summary-value--amber">
              {notClockedCount}
            </strong>
            <p>Employees yet to clock in today</p>
          </div>
        </article>
        <article className="directory-summary-card">
          <span className="directory-summary-icon">
            <SummaryIcon kind="clock" />
          </span>
          <div>
            <small>ATTENDANCE</small>
            <strong>
              {employees.length
                ? Math.round((presentCount / employees.length) * 100)
                : 0}
              %
            </strong>
            <p>Present of assigned members</p>
          </div>
        </article>
      </div>

      <section
        className="directory-employee-panel"
        aria-label="Employee directory"
      >
        <div className="directory-list-heading">
          <div>
            <h2>Employee Directory</h2>
            <p>
              10 requests per page <span>·</span> View and manage all resources
            </p>
          </div>
          <div className="directory-list-actions">
            <label className="directory-search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                value={query}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Search employees name , ID , project"
                aria-label="Search employees by name, ID, or project"
              />
            </label>
            <button
              type="button"
              className={`directory-filter-trigger ${showFilters ? "is-active" : ""}`}
              ref={filterTriggerRef}
              aria-label="Filter employees"
              aria-expanded={showFilters}
              onClick={() => {
                setDraftFilters(filters);
                setShowFilters((open) => !open);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 6h18M6 12h12M9 18h6" />
              </svg>
            </button>
          </div>
        </div>
        <div className="directory-table-wrap">
          {loading ? (
            <div className="directory-loading" role="status">
              Loading employee directory...
            </div>
          ) : (
            <DirectoryTable
              employees={visibleEmployees}
              sortKey={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
              onViewProfile={setActiveEmployee}
            />
          )}
        </div>
        <footer className="directory-pagination">
          <span>
            Showing {filteredEmployees.length ? (page - 1) * PAGE_SIZE + 1 : 0}{" "}
            - {Math.min(page * PAGE_SIZE, filteredEmployees.length)} of{" "}
            {filteredEmployees.length} employees
          </span>
          <nav aria-label="Directory pages">
            <button
              type="button"
              aria-label="First page"
              disabled={page === 1}
              onClick={() => setPage(1)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="m12 4-6 6 6 6m6-12-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="m12 4-6 6 6 6" />
              </svg>
            </button>
            {pageButtons.map((number, index) => (
              <span className="directory-page-button-wrap" key={number}>
                {pageCount > 5 &&
                  index > 0 &&
                  number - pageButtons[index - 1] > 1 && (
                    <span className="directory-page-ellipsis">...</span>
                  )}
                <button
                  type="button"
                  className={page === number ? "is-current" : ""}
                  aria-current={page === number ? "page" : undefined}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              </span>
            ))}
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= pageCount}
              onClick={() =>
                setPage((current) => Math.min(pageCount, current + 1))
              }
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="m8 4 6 6-6 6" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Last page"
              disabled={page >= pageCount}
              onClick={() => setPage(pageCount)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="m2 4 6 6-6 6m6-12 6 6-6 6" />
              </svg>
            </button>
          </nav>
        </footer>
        {showFilters && (
          <div className="directory-filter-anchor" ref={filterPopoverRef}>
            <DirectoryFilterPopover
              value={draftFilters}
              onChange={setDraftFilters}
              onClear={clearFilters}
              onApply={applyFilters}
              onClose={() => setShowFilters(false)}
            />
          </div>
        )}
      </section>
    </section>
  );
}
