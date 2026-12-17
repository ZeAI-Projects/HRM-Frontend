import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { EmployeeSelectionPopover } from "@/features/teamLead/components/EmployeeSelectionPopover";
import { TeamAttendanceChart } from "@/features/teamLead/components/TeamAttendanceChart";
import { TeamAvailabilityCard } from "@/features/teamLead/components/TeamAvailabilityCard";
import { TeamKpiRow } from "@/features/teamLead/components/TeamKpiRow";
import { TeamMembersCard } from "@/features/teamLead/components/TeamMembersCard";
import { TeamUpdatesCard } from "@/features/teamLead/components/TeamUpdatesCard";
import {
  fetchTlDashboard,
  fetchTlDirectory,
  performTlClockIn,
  performTlClockOut,
  performTlResetAttendance,
  performTlToggleBreak,
  setTlActiveTab,
  setTlBirthdayIndex,
  setTlHoursRange,
  setTlSummaryRange,
  setTlTeamAttendanceRange,
} from "@/features/teamLead/teamLeadSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import "@/features/dashboard/pages/DashboardPage.css";
import "@/features/teamLead/styles/teamLead.css";

export function TeamLeadDashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    dashboard,
    directory,
    activeTab,
    hoursRange,
    summaryRange,
    teamAttendanceRange,
    birthdayIndex,
    loading,
    actionLoading,
    error,
  } = useAppSelector((s) => s.teamLead);

  const [selectedMemberIds, setSelectedMemberIds] = useState<string[] | null>(
    null,
  );
  const [selectedDayId, setSelectedDayId] = useState("2026-11-06");

  useEffect(() => {
    dispatch(fetchTlDashboard());
    dispatch(fetchTlDirectory());
  }, [dispatch]);

  const assignedMembers = useMemo(
    () => directory.filter((member) => member.isAssignedTeamMember),
    [directory],
  );

  const activeSelectionIds = useMemo(
    () => selectedMemberIds ?? assignedMembers.map((member) => member.id),
    [assignedMembers, selectedMemberIds],
  );

  const scopedMembers = useMemo(() => {
    const idSet = new Set(activeSelectionIds);
    return assignedMembers.filter((member) => idSet.has(member.id));
  }, [activeSelectionIds, assignedMembers]);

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

  if (loading && !dashboard) {
    return (
      <div className="card loading-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading Team Lead workspace...</p>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <StatusBanner
        tone="error"
        message={error}
        actionLabel="Retry"
        onAction={() => dispatch(fetchTlDashboard())}
      />
    );
  }

  if (!dashboard) {
    return (
      <div className="card empty-state" role="status">
        <p>No dashboard data available.</p>
      </div>
    );
  }

  const { personal } = dashboard;
  const scaleRatio =
    assignedMembers.length > 0
      ? scopedMembers.length / assignedMembers.length
      : 1;

  return (
    <div className="dashboard-page tl-dashboard-page">
      {error && <StatusBanner tone="error" message={error} />}

      <div className="tl-dashboard-topbar">
        <div
          className="tl-subtabs"
          role="tablist"
          aria-label="Team Lead dashboard views"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "personal"}
            className={`tl-subtab ${activeTab === "personal" ? "is-active" : ""}`}
            onClick={() => dispatch(setTlActiveTab("personal"))}
          >
            My Dashboard
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "team"}
            className={`tl-subtab ${activeTab === "team" ? "is-active" : ""}`}
            onClick={() => dispatch(setTlActiveTab("team"))}
          >
            Team Dashboard
          </button>
        </div>

        {activeTab === "team" && (
          <EmployeeSelectionPopover
            members={assignedMembers}
            selectedIds={activeSelectionIds}
            onApply={(ids) => setSelectedMemberIds(ids)}
          />
        )}
      </div>

      {activeTab === "personal" ? (
        <DashboardPage
          externalState={{
            snapshot: personal,
            loading,
            actionLoading,
            error: null,
            hoursRange,
            summaryRange,
            birthdayIndex,
            embedded: true,
            onRetry: () => dispatch(fetchTlDashboard()),
            onClockIn: async () =>
              performTlClockIn.fulfilled.match(await dispatch(performTlClockIn())),
            onToggleBreak: async () =>
              performTlToggleBreak.fulfilled.match(
                await dispatch(performTlToggleBreak()),
              ),
            onClockOut: async () =>
              performTlClockOut.fulfilled.match(
                await dispatch(performTlClockOut()),
              ),
            onResetDemo: () => dispatch(performTlResetAttendance()),
            onChangeHoursRange: (range) => dispatch(setTlHoursRange(range)),
            onChangeSummaryRange: (range) => dispatch(setTlSummaryRange(range)),
            onChangeBirthday: (index) => dispatch(setTlBirthdayIndex(index)),
          }}
        />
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
              ranges={dashboard.teamAttendanceRanges}
              scaleRatio={scaleRatio}
              onChangeRange={(range) =>
                dispatch(setTlTeamAttendanceRange(range))
              }
            />
            <TeamAvailabilityCard
              days={dashboard.availabilityDays}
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
                navigate(`${ROUTES.TEAM_LEAD_DIRECTORY}/${memberId}`)
              }
            />
            <TeamUpdatesCard updates={dashboard.teamUpdates} />
          </section>
        </div>
      )}
    </div>
  );
}
