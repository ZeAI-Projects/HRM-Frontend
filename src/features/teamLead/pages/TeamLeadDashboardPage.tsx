import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChartSquareIcon,
  CalendarIcon,
  ClockIcon,
  PlusCircleCrossIcon,
} from "@/assets/icons";
import { StatusBanner } from "@/components/common/StatusBanner";
import { ROUTES } from "@/constants/routes";
import { AttendanceHoursChart } from "@/features/dashboard/components/AttendanceHoursChart";
import { AttendanceStatusCard } from "@/features/dashboard/components/AttendanceStatusCard";
import { AttendanceSummaryChart } from "@/features/dashboard/components/AttendanceSummaryChart";
import { AttendanceToast } from "@/features/dashboard/components/AttendanceToast";
import { DashboardWidgetsRow } from "@/features/dashboard/components/DashboardWidgetsRow";
import { WorkScheduleCard } from "@/features/dashboard/components/WorkScheduleCard";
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
import { formatMinutesToHm } from "@/utils/formatters";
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
  const [attendanceToast, setAttendanceToast] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const attendanceToastId = useRef(0);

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

  const handleBirthdayChange = useCallback(
    (index: number) => dispatch(setTlBirthdayIndex(index)),
    [dispatch],
  );

  const showAttendanceToast = useCallback((message: string) => {
    attendanceToastId.current += 1;
    setAttendanceToast({ id: attendanceToastId.current, message });
  }, []);

  const dismissAttendanceToast = useCallback(() => setAttendanceToast(null), []);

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
  const totalMonthHours = formatMinutesToHm(
    personal.attendance.weeklyMinutesBase + personal.attendance.todayMinutes,
  );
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
        <>
          <section
            className="dash-top-row"
            aria-label="Team Lead greeting and attendance"
          >
            <div className="welcome-card">
              <div className="welcome-card__icon" aria-hidden="true">
                <BarChartSquareIcon />
              </div>
              <div>
                <h1>Welcome back, {personal.employee.name}!</h1>
                <p>{personal.snapshotDateLabel}</p>
                <div className="welcome-card__meta">
                  <span className="role-pill">{personal.employee.role}</span>
                  <span className="emp-id-text">
                    Employee ID: {personal.employee.id}
                  </span>
                </div>
              </div>
            </div>

            <AttendanceStatusCard
              attendance={personal.attendance}
              scheduledShift={personal.employee.scheduledShift}
              shiftLabel={personal.employee.shiftLabel}
              busy={actionLoading}
              onClockIn={async () => {
                const res = await dispatch(performTlClockIn());
                if (performTlClockIn.fulfilled.match(res)) {
                  showAttendanceToast("Clocked in at 09:00 AM.");
                }
              }}
              onToggleBreak={async () => {
                const wasBreak = personal.attendance.status === "on-break";
                const res = await dispatch(performTlToggleBreak());
                if (performTlToggleBreak.fulfilled.match(res)) {
                  showAttendanceToast(
                    wasBreak
                      ? "Break ended. Back on shift."
                      : "Break started.",
                  );
                }
              }}
              onClockOut={async () => {
                const res = await dispatch(performTlClockOut());
                if (performTlClockOut.fulfilled.match(res)) {
                  showAttendanceToast(
                    "Clocked out for today. Have a great evening!",
                  );
                }
              }}
              onResetDemo={() => dispatch(performTlResetAttendance())}
            />
          </section>

          <section className="kpi-grid-4" aria-label="Personal work metrics">
            <button
              type="button"
              className="kpi-card card"
              onClick={() => navigate(ROUTES.HOLIDAYS)}
            >
              <div className="kpi-top">
                <div className="kpi-icon-circle">
                  <CalendarIcon />
                </div>
                <div>
                  <div className="kpi-label">WORKING DAYS LEFT</div>
                  <div className="kpi-value">
                    {personal.kpis.workingDaysLeft}
                    <span>days</span>
                  </div>
                </div>
              </div>
              <div className="kpi-foot">{personal.kpis.workingDaysNote}</div>
            </button>

            <button
              type="button"
              className="kpi-card card"
              onClick={() => navigate(ROUTES.LEAVES)}
            >
              <div className="kpi-top">
                <div className="kpi-icon-circle">
                  <PlusCircleCrossIcon />
                </div>
                <div>
                  <div className="kpi-label">LEAVES AVAILABLE</div>
                  <div className="kpi-value">
                    {personal.kpis.leavesAvailable}
                    <span>days</span>
                  </div>
                </div>
              </div>
              <div className="kpi-foot">{personal.kpis.leavesNote}</div>
            </button>

            <button
              type="button"
              className="kpi-card card"
              onClick={() => navigate(ROUTES.PERMISSIONS)}
            >
              <div className="kpi-top">
                <div className="kpi-icon-circle">
                  <ClockIcon />
                </div>
                <div>
                  <div className="kpi-label">PERMISSION HOURS LEFT</div>
                  <div className="kpi-value">
                    {personal.kpis.permissionHoursLeft}
                    <span>hrs</span>
                  </div>
                </div>
              </div>
              <div className="kpi-foot">{personal.kpis.permissionNote}</div>
            </button>

            <div className="kpi-card card">
              <div className="kpi-top">
                <div className="kpi-icon-circle">
                  <ClockIcon />
                </div>
                <div>
                  <div className="kpi-label">HOURS CLOCKED</div>
                  <div className="kpi-value">{totalMonthHours}</div>
                </div>
              </div>
              <div className="kpi-foot">{personal.kpis.hoursClockedNote}</div>
            </div>
          </section>

          <section
            className="dash-charts-row"
            aria-label="Personal attendance analytics"
          >
            <AttendanceHoursChart
              activeRange={hoursRange}
              ranges={personal.ranges}
              onChangeRange={(range) => dispatch(setTlHoursRange(range))}
            />
            <AttendanceSummaryChart
              activeRange={summaryRange}
              ranges={personal.ranges}
              onChangeRange={(range) => dispatch(setTlSummaryRange(range))}
            />
          </section>

          <section
            className="dash-bottom-grid"
            aria-label="Personal schedule and company updates"
          >
            <WorkScheduleCard
              attendance={personal.attendance}
              scheduledShift={personal.employee.scheduledShift}
            />
            <DashboardWidgetsRow
              announcements={personal.announcements}
              holidays={personal.upcomingHolidays}
              birthdays={personal.teamBirthdays}
              birthdayIndex={birthdayIndex}
              onChangeBirthday={handleBirthdayChange}
            />
          </section>
        </>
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

      {attendanceToast && (
        <AttendanceToast
          key={attendanceToast.id}
          message={attendanceToast.message}
          onDismiss={dismissAttendanceToast}
        />
      )}
    </div>
  );
}
