import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { ClockedStatusPill } from "@/features/teamLead/components/ClockedStatusPill";
import {
  TeamDirectoryActionMenu,
  type TeamDirectoryActionOption,
} from "@/features/teamLead/components/TeamDirectoryActionMenu";
import {
  TeamDirectoryFilterPopover,
  type TeamDirectoryFilters,
} from "@/features/teamLead/components/TeamDirectoryFilterPopover";
import { TeamKpiRow } from "@/features/teamLead/components/TeamKpiRow";
import {
  FilterBarsIcon,
  KebabVerticalIcon,
  SearchMagnifierIcon,
} from "@/features/teamLead/components/TeamLeadIcons";
import { fetchTlDirectory } from "@/features/teamLead/teamLeadSlice";
import {
  teamPerformanceService,
  type TeamReview,
} from "@/features/teamLead/services/teamPerformanceService";
import type { FeedbackReviewStatus as PerformanceStageStatus } from "@/features/performance/types/performanceFeedback.types";
import type {
  FeedbackStatus,
  TeamMemberRecord,
} from "@/features/teamLead/types/teamLead.types";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import {
  compareNumberValues,
  compareTextValues,
  sortRows,
  type SortDirection,
} from "@/utils/sorting";
import "@/features/teamLead/styles/teamLead.css";

const PAGE_SIZE = 10;

type SortField =
  | "employee"
  | "project"
  | "casualLeaves"
  | "sickLeaves"
  | "permissionHours"
  | "clockedStatus"
  | "feedbackStatus";

const EMPTY_FILTERS: TeamDirectoryFilters = {
  projects: [],
  clockedStatus: "",
  feedbackStatus: "",
};

function formatProjectSummary(projects: string[]): string {
  if (projects.length === 0) return "—";
  const primary = projects[0] === "ZeKA HRM" ? "ZeKA" : projects[0];
  return projects.length > 1 ? `${primary} + ${projects.length - 1}` : primary;
}

interface DirectoryDisplayMember extends TeamMemberRecord {
  feedbackBreakdown: {
    teamLead: PerformanceStageStatus;
    hr: PerformanceStageStatus;
  };
}

function resolveFeedbackForMember(
  member: TeamMemberRecord,
  latestReview: TeamReview | undefined,
): {
  status: FeedbackStatus;
  teamLead: PerformanceStageStatus;
  hr: PerformanceStageStatus;
} {
  if (latestReview) {
    const tlStatus = latestReview.teamLead.status;
    const hrStatus = latestReview.hr.status;
    return {
      status:
        tlStatus === "Completed" && hrStatus === "Completed"
          ? "Completed"
          : "Pending",
      teamLead: tlStatus,
      hr: hrStatus,
    };
  }
  return member.feedbackStatus === "Completed"
    ? { status: "Completed", teamLead: "Completed", hr: "Completed" }
    : { status: "Pending", teamLead: "Pending", hr: "Not sent" };
}

export function TeamDirectoryPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const userName = useAppSelector((s) => s.auth.session.user.name);
  const { directory, directoryLoading, error } = useAppSelector(
    (s) => s.teamLead,
  );
  const [teamReviews, setTeamReviews] = useState<TeamReview[]>([]);

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<TeamDirectoryFilters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [page, setPage] = useState(1);
  const [openActionMemberId, setOpenActionMemberId] = useState<string | null>(
    null,
  );

  const filterContainerRef = useRef<HTMLDivElement | null>(null);
  const tableWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (directory.length === 0) {
      dispatch(fetchTlDirectory());
    }
  }, [directory.length, dispatch]);

  useEffect(() => {
    let active = true;
    void teamPerformanceService
      .getTeam(userName)
      .then(({ reviews }) => {
        if (active) setTeamReviews(reviews);
      })
      .catch(() => {
        if (active) setTeamReviews([]);
      });
    return () => {
      active = false;
    };
  }, [userName]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        filterContainerRef.current &&
        !filterContainerRef.current.contains(target)
      ) {
        setFilterOpen(false);
      }
      if (tableWrapRef.current && !tableWrapRef.current.contains(target)) {
        setOpenActionMemberId(null);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const assignedMetrics = useMemo(() => {
    const assigned = directory.filter((item) => item.isAssignedTeamMember);
    const total = assigned.length;
    const present = assigned.filter((m) => m.clockedStatus === "Clocked").length;
    const onLeave = assigned.filter((m) => m.clockedStatus === "Leave").length;
    const notClockedIn = assigned.filter(
      (m) => m.clockedStatus === "Not Yet",
    ).length;
    const attendancePct = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, onLeave, notClockedIn, attendancePct };
  }, [directory]);

  const latestReviewByMember = useMemo(() => {
    const map = new Map<string, TeamReview>();
    for (const review of teamReviews) {
      const existing = map.get(review.memberId);
      if (!existing || review.month > existing.month) {
        map.set(review.memberId, review);
      }
    }
    return map;
  }, [teamReviews]);

  const syncedDirectory = useMemo<DirectoryDisplayMember[]>(
    () =>
      directory.map((member) => {
        const resolved = resolveFeedbackForMember(
          member,
          latestReviewByMember.get(member.id),
        );
        return {
          ...member,
          feedbackStatus: resolved.status,
          feedbackBreakdown: {
            teamLead: resolved.teamLead,
            hr: resolved.hr,
          },
        };
      }),
    [directory, latestReviewByMember],
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return syncedDirectory.filter((row) => {
      const matchesQuery =
        !q ||
        row.name.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q) ||
        row.projects.some((p) => p.toLowerCase().includes(q));

      const matchesProject =
        filters.projects.length === 0 ||
        row.projects.some((p) => filters.projects.includes(p));

      const matchesClocked =
        !filters.clockedStatus || row.clockedStatus === filters.clockedStatus;

      const matchesFeedback =
        !filters.feedbackStatus ||
        row.feedbackStatus === filters.feedbackStatus;

      return (
        matchesQuery && matchesProject && matchesClocked && matchesFeedback
      );
    });
  }, [filters, search, syncedDirectory]);

  const sortedRows = useMemo(() => {
    if (!sortField || !sortDirection) return filteredRows;

    const extractors: Record<
      SortField,
      {
        getValue: (r: DirectoryDisplayMember) => string | number;
        compare: (
          a: string | number | null | undefined,
          b: string | number | null | undefined,
        ) => number;
      }
    > = {
      employee: {
        getValue: (r) => r.name,
        compare: compareTextValues,
      },
      project: {
        getValue: (r) => formatProjectSummary(r.projects),
        compare: compareTextValues,
      },
      casualLeaves: {
        getValue: (r) => r.casualLeavesDays,
        compare: compareNumberValues,
      },
      sickLeaves: {
        getValue: (r) => r.sickLeavesDays,
        compare: compareNumberValues,
      },
      permissionHours: {
        getValue: (r) => r.permissionHours,
        compare: compareNumberValues,
      },
      clockedStatus: {
        getValue: (r) => r.clockedStatus,
        compare: compareTextValues,
      },
      feedbackStatus: {
        getValue: (r) => r.feedbackStatus,
        compare: compareTextValues,
      },
    };

    const config = extractors[sortField];
    return sortRows(
      filteredRows,
      sortDirection,
      config.getValue,
      config.compare,
    );
  }, [filteredRows, sortDirection, sortField]);

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageRows = sortedRows.slice(startIndex, startIndex + PAGE_SIZE);
  const startDisplay = sortedRows.length === 0 ? 0 : startIndex + 1;
  const endDisplay = Math.min(startIndex + PAGE_SIZE, sortedRows.length);

  const hasActiveFilters =
    filters.projects.length > 0 ||
    Boolean(filters.clockedStatus) ||
    Boolean(filters.feedbackStatus);

  function toggleSort(field: SortField) {
    setPage(1);
    if (sortField !== field) {
      setSortField(field);
      setSortDirection("ascending");
      return;
    }
    if (sortDirection === "ascending") {
      setSortDirection("descending");
      return;
    }
    setSortField(null);
    setSortDirection(null);
  }

  function handleActionSelect(
    action: TeamDirectoryActionOption,
    member: TeamMemberRecord,
  ) {
    setOpenActionMemberId(null);
    navigate(action.route, {
      state: {
        memberId: member.id,
        memberName: member.name,
        action: action.id,
        fromTeamDirectory: true,
      },
    });
  }

  return (
    <div className="tl-directory-page">
      <header className="tl-page-header">
        <PageBackButton
          to={ROUTES.TEAM_LEAD_DASHBOARD}
          ariaLabel="Back to Team Lead Dashboard"
        />
        <div>
          <h1>Team Directory</h1>
          <p>View and manage all employees across the organization.</p>
        </div>
      </header>

      {error && <StatusBanner tone="error" message={error} />}

      <TeamKpiRow
        totalResources={assignedMetrics.total}
        presentToday={assignedMetrics.present}
        onLeave={assignedMetrics.onLeave}
        notClockedIn={assignedMetrics.notClockedIn}
        attendancePct={assignedMetrics.attendancePct}
      />

      <section
        className="card tl-directory-card"
        aria-label="Employee Directory"
      >
        <div className="tl-directory-card__head">
          <div>
            <h2>Employee Directory</h2>
            <p>10 requests per page · View and manage all resources</p>
          </div>

          <div className="tl-directory-card__controls" ref={filterContainerRef}>
            <label className="tl-search-box tl-search-box--wide">
              <span className="tl-search-box__icon" aria-hidden="true">
                <SearchMagnifierIcon />
              </span>
              <input
                type="search"
                placeholder="Search employee name, id, project."
                aria-label="Search employee name, id, project"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </label>

            <button
              type="button"
              className={`tl-filter-btn ${hasActiveFilters ? "is-active" : ""}`}
              aria-label="Open directory filters"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((prev) => !prev)}
            >
              <FilterBarsIcon />
            </button>

            {filterOpen && (
              <TeamDirectoryFilterPopover
                appliedFilters={filters}
                onApply={(next) => {
                  setFilters(next);
                  setPage(1);
                  setFilterOpen(false);
                }}
                onClear={() => {
                  setFilters(EMPTY_FILTERS);
                  setPage(1);
                  setFilterOpen(false);
                }}
                onClose={() => setFilterOpen(false)}
              />
            )}
          </div>
        </div>

        <div className="tl-directory-table-wrap" ref={tableWrapRef}>
          {directoryLoading && directory.length === 0 ? (
            <div className="loading-state" role="status" aria-live="polite">
              <div className="spinner" aria-hidden="true" />
              <p>Loading employee directory...</p>
            </div>
          ) : pageRows.length === 0 ? (
            <div className="empty-state" role="status">
              <p>No matching employees found.</p>
            </div>
          ) : (
            <table className="tl-directory-table">
              <thead>
                <tr>
                  <SortableTableHeader
                    label="Employee"
                    direction={sortField === "employee" ? sortDirection : null}
                    onSort={() => toggleSort("employee")}
                  />
                  <SortableTableHeader
                    label="Project"
                    direction={sortField === "project" ? sortDirection : null}
                    onSort={() => toggleSort("project")}
                  />
                  <SortableTableHeader
                    label="Casual Leaves"
                    direction={
                      sortField === "casualLeaves" ? sortDirection : null
                    }
                    onSort={() => toggleSort("casualLeaves")}
                  />
                  <SortableTableHeader
                    label="Sick Leaves"
                    direction={
                      sortField === "sickLeaves" ? sortDirection : null
                    }
                    onSort={() => toggleSort("sickLeaves")}
                  />
                  <SortableTableHeader
                    label="Permission Hours"
                    direction={
                      sortField === "permissionHours" ? sortDirection : null
                    }
                    onSort={() => toggleSort("permissionHours")}
                  />
                  <SortableTableHeader
                    label="Clocked In Status"
                    direction={
                      sortField === "clockedStatus" ? sortDirection : null
                    }
                    onSort={() => toggleSort("clockedStatus")}
                  />
                  <SortableTableHeader
                    label="Feedback Status"
                    direction={
                      sortField === "feedbackStatus" ? sortDirection : null
                    }
                    onSort={() => toggleSort("feedbackStatus")}
                  />
                  <SortableTableHeader label="Action" sortable={false} />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((member) => {
                  const hasMultipleProjects = member.projects.length > 1;
                  const actionOpen = openActionMemberId === member.id;

                  return (
                    <tr key={member.id}>
                      <td>
                        <button
                          type="button"
                          className="tl-emp-cell-btn"
                          onClick={() =>
                            navigate(`${ROUTES.TEAM_LEAD_DIRECTORY}/${member.id}`)
                          }
                        >
                          <strong>{member.name}</strong>
                          <span>{member.id}</span>
                        </button>
                      </td>

                      <td className="tl-project-cell">
                        {hasMultipleProjects ? (
                          <div className="tl-project-cell__wrap">
                            <span
                              className="tl-project-trigger"
                              tabIndex={0}
                              aria-describedby={`tl-project-popover-${member.id}`}
                            >
                              {formatProjectSummary(member.projects)}
                            </span>
                            <div
                              id={`tl-project-popover-${member.id}`}
                              className="tl-project-popover card"
                              role="tooltip"
                              aria-label={`Projects for ${member.name}`}
                            >
                              {member.projects.map((project) => (
                                <div
                                  key={project}
                                  className="tl-project-popover__item"
                                >
                                  {project}
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <span>{formatProjectSummary(member.projects)}</span>
                        )}
                      </td>

                      <td>{member.casualLeavesDays} Days</td>
                      <td>{member.sickLeavesDays} Days</td>
                      <td>{member.permissionHours} h</td>
                      <td>
                        <ClockedStatusPill status={member.clockedStatus} />
                      </td>
                      <td>
                        <div className="tl-feedback-cell__wrap">
                          <span
                            className={`status-pill ${
                              member.feedbackStatus === "Completed"
                                ? "status-pill--completed"
                                : "status-pill--pending"
                            }`}
                            tabIndex={0}
                            aria-describedby={`tl-feedback-popover-${member.id}`}
                          >
                            {member.feedbackStatus}
                          </span>
                          <div
                            id={`tl-feedback-popover-${member.id}`}
                            className="tl-feedback-popover card"
                            role="tooltip"
                            aria-label={`Feedback breakdown for ${member.name}`}
                          >
                            <div className="tl-feedback-popover__row">
                              <span className="tl-feedback-popover__role">
                                Team Lead
                              </span>
                              <span
                                className={`tl-feedback-popover__status tl-feedback-popover__status--${member.feedbackBreakdown.teamLead
                                  .toLowerCase()
                                  .replace(/\s+/g, "-")}`}
                              >
                                {member.feedbackBreakdown.teamLead}
                              </span>
                            </div>
                            <div className="tl-feedback-popover__row">
                              <span className="tl-feedback-popover__role">
                                HR Manager
                              </span>
                              <span
                                className={`tl-feedback-popover__status tl-feedback-popover__status--${member.feedbackBreakdown.hr
                                  .toLowerCase()
                                  .replace(/\s+/g, "-")}`}
                              >
                                {member.feedbackBreakdown.hr}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="tl-action-cell">
                        <div className="tl-action-cell__wrap">
                          <button
                            type="button"
                            className="tl-kebab-btn"
                            aria-label={`Open actions for ${member.name}`}
                            aria-expanded={actionOpen}
                            aria-haspopup="menu"
                            onClick={() => {
                              setOpenActionMemberId(
                                actionOpen ? null : member.id,
                              );
                            }}
                          >
                            <KebabVerticalIcon />
                          </button>
                          {actionOpen && (
                            <TeamDirectoryActionMenu
                              member={member}
                              onSelectAction={handleActionSelect}
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="tl-directory-footer">
          <span className="tl-directory-footer__summary">
            Showing {startDisplay} - {endDisplay} of {sortedRows.length} Employees
          </span>
          <PaginationControls
            page={safePage}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </div>
      </section>
    </div>
  );
}
