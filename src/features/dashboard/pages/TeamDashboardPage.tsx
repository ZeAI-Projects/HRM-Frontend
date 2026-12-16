import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { TEAM_DIRECTORY_EMPLOYEES } from "@/features/teamDirectory/data/teamDirectory.data";
import "./TeamDashboardPage.css";

type MemberStatus = "Clocked" | "Not Yet" | "Leave";
type Member = { name: string; id: string; status: MemberStatus };
type Range = "Last 5 days" | "Last 3 months" | "Last 12 months";

const MEMBERS: Member[] = TEAM_DIRECTORY_EMPLOYEES.map((employee) => ({
  name: employee.name,
  id: employee.id,
  status: employee.attendance,
}));

const UPDATES = [
  {
    title: "Leave Approval Pending",
    description: "Leave requests awaiting approval.",
    count: 5,
    icon: "calendar",
  },
  {
    title: "Work From Home Approval Pending",
    description: "Work from home requests awaiting approval.",
    count: 3,
    icon: "home",
  },
  {
    title: "Feedback Pending",
    description: "Employee feedback awaiting completion.",
    count: 4,
    icon: "message",
  },
  {
    title: "Profile Update Request",
    description: "Employee profile update acceptance.",
    count: 4,
    icon: "file",
  },
];

const CHARTS: Record<
  Range,
  { labels: string[]; values: number[]; max: number; ticks: number[] }
> = {
  "Last 5 days": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    values: [8, 10, 7, 11, 9],
    max: 12,
    ticks: [12, 9, 6, 3, 0],
  },
  "Last 3 months": {
    labels: ["Sep", "Oct", "Nov"],
    values: [10, 8, 9],
    max: 12,
    ticks: [12, 9, 6, 3, 0],
  },
  "Last 12 months": {
    labels: ["Jan", "Mar", "May", "Jul", "Sep", "Nov"],
    values: [7, 8, 9, 8, 10, 9],
    max: 12,
    ticks: [12, 9, 6, 3, 0],
  },
};

function TeamIcon({ name }: { name: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const paths: Record<string, ReactNode> = {
    users: (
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
    home: <path d="m3 11 9-8 9 8M5.5 9.5V21h13V9.5M9 21v-7h6v7" />,
    message: (
      <>
        <path d="M4 5h16v12H9l-5 4z" />
        <path d="M8 9h8M8 13h5" />
      </>
    ),
    file: (
      <>
        <path d="M6 3h8l5 5v13H6z" />
        <path d="M14 3v6h5M9 13h7M9 17h7" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5" />
      </>
    ),
    filter: <path d="M3 6h18M6 12h12M9 18h6" />,
    chevron: <path d="m6 9 6 6 6-6" />,
  };

  return (
    <svg
      className="team-icon-svg"
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...common}
    >
      {paths[name] ?? paths.file}
    </svg>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

export function TeamDashboardPage() {
  const employeePickerRef = useRef<HTMLDivElement>(null);
  const memberFilterRef = useRef<HTMLDivElement>(null);
  const memberFilterButtonRef = useRef<HTMLButtonElement>(null);
  const [range, setRange] = useState<Range>("Last 5 days");
  const [query, setQuery] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [draftStatus, setDraftStatus] = useState("All statuses");
  const [showStatusOptions, setShowStatusOptions] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showEmployees, setShowEmployees] = useState(false);
  const [selectedDate, setSelectedDate] = useState("2026-11-06");
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    MEMBERS.map((member) => member.id),
  );
  const [appliedIds, setAppliedIds] = useState<string[]>(() =>
    MEMBERS.map((member) => member.id),
  );

  useEffect(() => {
    function closeEmployeePicker(event: PointerEvent) {
      if (
        employeePickerRef.current &&
        !employeePickerRef.current.contains(event.target as Node)
      ) {
        setShowEmployees(false);
      }
    }

    document.addEventListener("pointerdown", closeEmployeePicker);
    return () =>
      document.removeEventListener("pointerdown", closeEmployeePicker);
  }, []);

  useEffect(() => {
    function closeMemberFilter(event: PointerEvent) {
      const target = event.target as Node;
      if (
        memberFilterRef.current &&
        !memberFilterRef.current.contains(target) &&
        !memberFilterButtonRef.current?.contains(target)
      ) {
        setShowFilter(false);
      }
    }

    document.addEventListener("pointerdown", closeMemberFilter);
    return () => document.removeEventListener("pointerdown", closeMemberFilter);
  }, []);

  const selectedMembers = useMemo(
    () => MEMBERS.filter((member) => appliedIds.includes(member.id)),
    [appliedIds],
  );
  const visibleMembers = useMemo(
    () =>
      selectedMembers.filter(
        (member) =>
          `${member.name} ${member.id}`
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (status === "All statuses" || member.status === status),
      ),
    [selectedMembers, query, status],
  );
  const employeeOptions = useMemo(
    () =>
      MEMBERS.filter((member) =>
        `${member.name} ${member.id}`
          .toLowerCase()
          .includes(employeeSearch.toLowerCase()),
      ),
    [employeeSearch],
  );
  const chart = CHARTS[range];
  const presentCount = selectedMembers.filter(
    (member) => member.status === "Clocked",
  ).length;
  const leaveCount = selectedMembers.filter(
    (member) => member.status === "Leave",
  ).length;
  const notClockedCount = selectedMembers.filter(
    (member) => member.status === "Not Yet",
  ).length;
  const attendancePercent = selectedMembers.length
    ? Math.round((presentCount / selectedMembers.length) * 100)
    : 0;

  return (
    <section className="team-dashboard" aria-label="Team dashboard">
      <div className="team-dashboard__toolbar">
        <div />
        <div className="team-employee-picker-wrap" ref={employeePickerRef}>
          <button
            className="team-employee-picker"
            onClick={() => setShowEmployees((open) => !open)}
            aria-expanded={showEmployees}
          >
            <span className="team-icon">
              <TeamIcon name="users" />
            </span>
            <strong>
              {appliedIds.length === MEMBERS.length
                ? "All Employees"
                : "Selected Employees"}
            </strong>
            <span>· {appliedIds.length} employees</span>
            <span className="team-caret">
              <span />
            </span>
          </button>
          {showEmployees && (
            <div className="team-employee-menu">
              <div className="team-picker-search">
                <TeamIcon name="search" />
                <input
                  aria-label="Search employees"
                  placeholder="Search name or ID"
                  value={employeeSearch}
                  onChange={(event) => setEmployeeSearch(event.target.value)}
                />
              </div>
              <div className="team-employee-options">
                {employeeOptions.map((member) => (
                  <label key={member.id}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(member.id)}
                      onChange={() =>
                        setSelectedIds((ids) =>
                          ids.includes(member.id)
                            ? ids.filter((id) => id !== member.id)
                            : [...ids, member.id],
                        )
                      }
                    />
                    <span className="team-avatar">{initials(member.name)}</span>
                    <strong>{member.name}</strong>
                    <small>{member.id}</small>
                  </label>
                ))}
              </div>
              <div className="team-picker-actions">
                <button
                  onClick={() =>
                    setSelectedIds(MEMBERS.map((member) => member.id))
                  }
                >
                  Select all
                </button>
                <button onClick={() => setSelectedIds([])}>Clear</button>
                <button
                  className="team-button"
                  onClick={() => {
                    setAppliedIds(selectedIds);
                    setShowEmployees(false);
                  }}
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="team-kpis">
        <article>
          <span className="team-kpi-icon">
            <TeamIcon name="users" />
          </span>
          <div>
            <small>TOTAL RESOURCES</small>
            <strong>{selectedMembers.length}</strong>
            <p>Assigned team members</p>
          </div>
        </article>
        <article>
          <span className="team-kpi-icon is-green">
            <TeamIcon name="check" />
          </span>
          <div>
            <small>PRESENT TODAY</small>
            <strong className="is-green-text">{presentCount}</strong>
            <p>Clocked in for the day</p>
          </div>
        </article>
        <article>
          <span className="team-kpi-icon">
            <TeamIcon name="calendar" />
          </span>
          <div>
            <small>ON LEAVE</small>
            <strong>{leaveCount}</strong>
            <p>Approved leave today</p>
          </div>
        </article>
        <article>
          <span className="team-kpi-icon is-amber">
            <TeamIcon name="clock" />
          </span>
          <div>
            <small>NOT CLOCKED IN</small>
            <strong className="is-amber-text">{notClockedCount}</strong>
            <p>Employees yet to clock in today</p>
          </div>
        </article>
        <article>
          <span className="team-kpi-icon">
            <TeamIcon name="clock" />
          </span>
          <div>
            <small>ATTENDANCE</small>
            <strong>{attendancePercent}%</strong>
            <p>Present of assigned members</p>
          </div>
        </article>
      </div>

      <div className="team-main-grid">
        <article className="team-panel team-attendance">
          <div className="team-panel-heading">
            <div>
              <h2>Team Attendance</h2>
              <p>Number of sample team members present</p>
            </div>
            <div className="team-range">
              {(
                ["Last 5 days", "Last 3 months", "Last 12 months"] as Range[]
              ).map((item) => (
                <button
                  key={item}
                  className={range === item ? "is-active" : ""}
                  onClick={() => setRange(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="team-chart" aria-label={`Team attendance, ${range}`}>
            <div className="team-y-label">Team members present</div>
            <div className="team-chart-y">
              {chart.ticks.map((value) => (
                <span key={value}>{value}</span>
              ))}
            </div>
            <div className="team-bars">
              {chart.values.map((value, index) => (
                <div className="team-bar-column" key={chart.labels[index]}>
                  <strong>{value}</strong>
                  <i
                    style={{ height: `${(value / chart.max) * 100}%` }}
                    className={
                      index === chart.values.length - 1 ? "is-current" : ""
                    }
                  />
                  <span>{chart.labels[index]}</span>
                </div>
              ))}
            </div>
            <div className="team-x-label">
              {range === "Last 5 days" ? "Day of week" : "Month"}
            </div>
          </div>
        </article>

        <article className="team-panel team-availability">
          <h2>Team Availability</h2>
          <p>Status for the selected day</p>
          <label className="team-date">
            <TeamIcon name="clock" />
            <select
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              aria-label="Selected day"
            >
              <option value="2026-11-06">Friday, 06 November 2026</option>
              <option value="2026-11-05">Thursday, 05 November 2026</option>
              <option value="2026-11-04">Wednesday, 04 November 2026</option>
            </select>
            <span className="team-date-chevron" aria-hidden="true">
              <TeamIcon name="chevron" />
            </span>
          </label>
          <div className="team-status-card is-present">
            <span>
              <TeamIcon name="check" />
            </span>
            <div>
              <strong>Clocked In</strong>
              <small>Present for the selected day</small>
            </div>
            <b>{presentCount}</b>
          </div>
          <div className="team-status-card is-absent">
            <span>×</span>
            <div>
              <strong>Not Clocked In</strong>
              <small>No clock-in recorded</small>
            </div>
            <b>{notClockedCount}</b>
          </div>
          <div className="team-status-card is-leave">
            <span>
              <TeamIcon name="calendar" />
            </span>
            <div>
              <strong>On Leave</strong>
              <small>Approved for the selected day</small>
            </div>
            <b>{leaveCount}</b>
          </div>
        </article>

        <article className="team-panel team-members">
          <div className="team-panel-heading">
            <div>
              <h2>Team Members</h2>
              <p>Attendance status for assigned team members</p>
            </div>
            <div className="team-member-tools">
              <label className="team-member-search">
                <TeamIcon name="search" />
                <input
                  placeholder="Search name or employee ID"
                  aria-label="Search team members"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <button
                className="team-filter-button"
                ref={memberFilterButtonRef}
                aria-label="Filter team members"
                aria-expanded={showFilter}
                onClick={() => {
                  setDraftStatus(status);
                  setShowFilter((open) => !open);
                }}
              >
                <TeamIcon name="filter" />
              </button>
            </div>
          </div>
          {showFilter && (
            <div className="team-status-filter" ref={memberFilterRef}>
              <button
                className="team-close"
                onClick={() => setShowFilter(false)}
                aria-label="Close filter"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m4 4 8 8M12 4l-8 8" />
                </svg>
              </button>
              <strong>Filter</strong>
              <label>
                Clocked Status
                <span className="team-status-select">
                  <button
                    type="button"
                    className="team-status-select-button"
                    aria-haspopup="listbox"
                    aria-expanded={showStatusOptions}
                    onClick={() => setShowStatusOptions((open) => !open)}
                  >
                    {draftStatus === "All statuses"
                      ? "Select Status"
                      : draftStatus}
                  </button>
                  {showStatusOptions && (
                    <div
                      className="team-status-options"
                      role="listbox"
                      aria-label="Clocked Status"
                    >
                      {[
                        ["All statuses", "Select Status"],
                        ["Clocked", "Clocked"],
                        ["Not Yet", "Not Yet"],
                        ["Leave", "Leave"],
                      ].map(([value, label]) => (
                        <button
                          type="button"
                          role="option"
                          aria-selected={draftStatus === value}
                          key={value}
                          onClick={() => {
                            setDraftStatus(value);
                            setShowStatusOptions(false);
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </span>
              </label>
              <div>
                <button
                  onClick={() => {
                    setDraftStatus("All statuses");
                    setStatus("All statuses");
                  }}
                >
                  Clear
                </button>
                <button
                  className="team-button"
                  onClick={() => {
                    setStatus(draftStatus);
                    setShowFilter(false);
                  }}
                >
                  Apply
                </button>
              </div>
            </div>
          )}
          <div className="team-members-header">
            <span>Member</span>
            <span>Clocked Status</span>
          </div>
          <div className="team-members-list">
            {visibleMembers.map((member) => (
              <div className="team-member-row" key={member.id}>
                <span className="team-avatar">{initials(member.name)}</span>
                <div className="team-member-name">
                  <strong>{member.name}</strong>
                  <small>{member.id}</small>
                </div>
                <span
                  className={`team-member-status ${member.status === "Clocked" ? "is-present" : member.status === "Leave" ? "is-leave" : "is-absent"}`}
                >
                  <i />
                  {member.status}
                </span>
              </div>
            ))}
            {visibleMembers.length === 0 && (
              <p className="team-empty">No team members match your filters.</p>
            )}
          </div>
        </article>

        <article className="team-panel team-updates">
          <h2>Team Updates</h2>
          <div className="team-updates-list">
            {UPDATES.map((update) => (
              <div className="team-update" key={update.title}>
                <span>
                  <TeamIcon name={update.icon} />
                </span>
                <div>
                  <strong>{update.title}</strong>
                  <small>{update.description}</small>
                </div>
                <b>{update.count}</b>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
