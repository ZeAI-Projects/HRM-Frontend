import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import {
  fetchDashboard,
  performClockIn,
  performClockOut,
  performResetAttendance,
  performToggleBreak,
  setBirthdayIndex,
  setHoursRange,
  setSummaryRange,
} from "@/features/dashboard/dashboardSlice";
import { HrEmployeeSelectionPopover } from "@/features/hrExecutive/components/HrEmployeeSelectionPopover";
import {
  buildHrEmployeeGroups,
  getGroupPeople,
} from "@/features/hrExecutive/data/hrDashboardGroups";
import { TeamAttendanceChart } from "@/features/teamLead/components/TeamAttendanceChart";
import { TeamAvailabilityCard } from "@/features/teamLead/components/TeamAvailabilityCard";
import { TeamKpiRow } from "@/features/teamLead/components/TeamKpiRow";
import { TeamMembersCard } from "@/features/teamLead/components/TeamMembersCard";
import { TeamUpdatesCard } from "@/features/teamLead/components/TeamUpdatesCard";
import {
  fetchTlDashboard,
  fetchTlDirectory,
  setTlTeamAttendanceRange,
} from "@/features/teamLead/teamLeadSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import "@/features/dashboard/pages/DashboardPage.css";
import "@/features/teamLead/styles/teamLead.css";

/**
 * HR Executive & HR Manager landing dashboard.
 * Reuses Employee's DashboardPage for "My Dashboard" and TL's Team Dashboard
 * widgets scoped to all organization directory members for "Team Dashboard".
 */
export function HrDashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const user = useAppSelector((s) => s.auth.session.user);
  const personalState = useAppSelector((s) => s.dashboard);
  const {
    dashboard: teamDashboard,
    directory,
    teamAttendanceRange,
    loading: teamLoading,
    error: teamError,
  } = useAppSelector((s) => s.teamLead);

  const [activeTab, setActiveTab] = useState<"personal" | "team">("personal");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[] | null>(
    null,
  );
  const [selectedDayId, setSelectedDayId] = useState("2026-11-06");

  useEffect(() => {
    void dispatch(fetchDashboard());
    void dispatch(fetchTlDashboard());
    void dispatch(fetchTlDirectory());
  }, [dispatch]);

  useEffect(() => {
    setSelectedMemberIds(null);
  }, [user.demoRole]);

  const employeeGroups = useMemo(
    () => buildHrEmployeeGroups(directory, user.demoRole),
    [directory, user.demoRole],
  );

  const allAvailableMembers = useMemo(
    () => employeeGroups.flatMap(getGroupPeople),
    [employeeGroups],
  );

  const activeSelectionIds = useMemo(
    () => selectedMemberIds ?? allAvailableMembers.map((member) => member.id),
    [allAvailableMembers, selectedMemberIds],
  );

  const scopedMembers = useMemo(() => {
    const idSet = new Set(activeSelectionIds);
    return allAvailableMembers.filter((member) => idSet.has(member.id));
  }, [activeSelectionIds, allAvailableMembers]);

  const teamMetrics = useMemo(() => {
    const total = scopedMembers.length;
    const present = scopedMembers.filter(
      (m) => m.clockedStatus === "Clocked",
    ).length;
    const onLeave = scopedMembers.filter(
      (m) => m.clockedStatus === "Leave",
    ).length;
    const notClockedIn = scopedMembers.filter(
      (m) => m.clockedStatus === "Not Yet",
    ).length;
    const attendancePct =
      total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, onLeave, notClockedIn, attendancePct };
  }, [scopedMembers]);

  const personalSnapshot = useMemo(() => {
    if (!personalState.snapshot) return null;
    return {
      ...personalState.snapshot,
      employee: {
        ...personalState.snapshot.employee,
        id: user.id,
        name: user.name,
        initials: user.initials,
        email: user.email,
        role: user.role,
      },
    };
  }, [personalState.snapshot, user]);

  const scaleRatio =
    allAvailableMembers.length > 0
      ? scopedMembers.length / allAvailableMembers.length
      : 1;

  return (
    <div className="dashboard-page tl-dashboard-page">
      <div className="tl-dashboard-topbar">
        <div
          className="tl-subtabs"
          role="tablist"
          aria-label="HR dashboard views"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "personal"}
            className={`tl-subtab ${activeTab === "personal" ? "is-active" : ""}`}
            onClick={() => setActiveTab("personal")}
          >
            My Dashboard
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "team"}
            className={`tl-subtab ${activeTab === "team" ? "is-active" : ""}`}
            onClick={() => setActiveTab("team")}
          >
            Team Dashboard
          </button>
        </div>

        {activeTab === "team" && (
          <HrEmployeeSelectionPopover
            groups={employeeGroups}
            selectedIds={activeSelectionIds}
            isHrManager={user.demoRole === "hr-manager"}
            onApply={(ids) => setSelectedMemberIds(ids)}
          />
        )}
      </div>

      {activeTab === "personal" ? (
        <DashboardPage
          externalState={{
            snapshot: personalSnapshot,
            loading: personalState.loading,
            actionLoading: personalState.actionLoading,
            error: personalState.error,
            hoursRange: personalState.hoursRange,
            summaryRange: personalState.summaryRange,
            birthdayIndex: personalState.birthdayIndex,
            embedded: true,
            onRetry: () => dispatch(fetchDashboard()),
            onClockIn: async () =>
              performClockIn.fulfilled.match(await dispatch(performClockIn())),
            onToggleBreak: async () =>
              performToggleBreak.fulfilled.match(
                await dispatch(performToggleBreak()),
              ),
            onClockOut: async () =>
              performClockOut.fulfilled.match(await dispatch(performClockOut())),
            onResetDemo: () => dispatch(performResetAttendance()),
            onChangeHoursRange: (range) => dispatch(setHoursRange(range)),
            onChangeSummaryRange: (range) => dispatch(setSummaryRange(range)),
            onChangeBirthday: (index) => dispatch(setBirthdayIndex(index)),
          }}
        />
      ) : teamLoading && !teamDashboard ? (
        <div className="card loading-state" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <p>Loading organization dashboard...</p>
        </div>
      ) : teamError && !teamDashboard ? (
        <StatusBanner
          tone="error"
          message={teamError}
          actionLabel="Retry"
          onAction={() => {
            void dispatch(fetchTlDashboard());
            void dispatch(fetchTlDirectory());
          }}
        />
      ) : !teamDashboard ? (
        <div className="card empty-state" role="status">
          <p>No dashboard data available.</p>
        </div>
      ) : (
        <div className="tl-team-view">
          <TeamKpiRow
            totalResources={teamMetrics.total}
            presentToday={teamMetrics.present}
            onLeave={teamMetrics.onLeave}
            notClockedIn={teamMetrics.notClockedIn}
            attendancePct={teamMetrics.attendancePct}
          />

          <section
            className="tl-team-mid-grid"
            aria-label="Team attendance and availability"
          >
            <TeamAttendanceChart
              activeRange={teamAttendanceRange}
              ranges={teamDashboard.teamAttendanceRanges}
              scaleRatio={scaleRatio}
              onChangeRange={(range) =>
                dispatch(setTlTeamAttendanceRange(range))
              }
            />
            <TeamAvailabilityCard
              days={teamDashboard.availabilityDays}
              selectedDayId={selectedDayId}
              liveTodayCounts={{
                clockedIn: teamMetrics.present,
                notClockedIn: teamMetrics.notClockedIn,
                onLeave: teamMetrics.onLeave,
              }}
              onSelectDay={setSelectedDayId}
            />
          </section>

          <section
            className="tl-team-bottom-grid"
            aria-label="Team members and pending updates"
          >
            <TeamMembersCard
              members={scopedMembers}
              onSelectMember={(memberId) =>
                navigate(`${ROUTES.TEAM_DIRECTORY}/${memberId}`)
              }
            />
            <TeamUpdatesCard updates={teamDashboard.teamUpdates} />
          </section>
        </div>
      )}
    </div>
  );
}
