import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { showBanner } from "@/app/uiSlice";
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
import { DashboardWidgetsRow } from "@/features/dashboard/components/DashboardWidgetsRow";
import { WorkScheduleCard } from "@/features/dashboard/components/WorkScheduleCard";
import {
  fetchDashboard,
  performClockIn,
  performClockOut,
  performResetAttendance,
  performToggleBreak,
  sendBirthdayWish,
  setBirthdayIndex,
  setHoursRange,
  setSummaryRange,
} from "@/features/dashboard/dashboardSlice";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { formatMinutesToHm } from "@/utils/formatters";
import "./DashboardPage.css";

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    snapshot,
    loading,
    actionLoading,
    error,
    hoursRange,
    summaryRange,
    birthdayIndex,
    wishedIds,
  } = useAppSelector((s) => s.dashboard);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  if (loading && !snapshot) {
    return (
      <div className="card loading-state" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading your workspace dashboard...</p>
      </div>
    );
  }

  if (error && !snapshot) {
    return (
      <StatusBanner
        tone="error"
        message={error}
        actionLabel="Retry"
        onAction={() => dispatch(fetchDashboard())}
      />
    );
  }

  if (!snapshot) {
    return (
      <div className="card empty-state" role="status">
        <p>No dashboard data available.</p>
      </div>
    );
  }

  const totalMonthHours = formatMinutesToHm(
    snapshot.attendance.weeklyMinutesBase + snapshot.attendance.todayMinutes,
  );

  return (
    <div className="dashboard-page">
      {error && <StatusBanner tone="error" message={error} />}

      <section className="dash-top-row" aria-label="Employee greeting and attendance">
        <div className="welcome-card">
          <div className="welcome-card__icon" aria-hidden="true">
            <BarChartSquareIcon />
          </div>
          <div>
            <h1>Welcome back, {snapshot.employee.name}!</h1>
            <p>{snapshot.snapshotDateLabel}</p>
            <div className="welcome-card__meta">
              <span className="role-pill">{snapshot.employee.role}</span>
              <span className="emp-id-text">Employee ID: {snapshot.employee.id}</span>
            </div>
          </div>
        </div>

        <AttendanceStatusCard
          attendance={snapshot.attendance}
          scheduledShift={snapshot.employee.scheduledShift}
          shiftLabel={snapshot.employee.shiftLabel}
          busy={actionLoading}
          onClockIn={async () => {
            const res = await dispatch(performClockIn());
            if (performClockIn.fulfilled.match(res)) {
              dispatch(showBanner({ tone: "success", message: "Clocked in at 09:00 AM." }));
            }
          }}
          onToggleBreak={async () => {
            const wasBreak = snapshot.attendance.status === "on-break";
            const res = await dispatch(performToggleBreak());
            if (performToggleBreak.fulfilled.match(res)) {
              dispatch(
                showBanner({
                  tone: "info",
                  message: wasBreak ? "Break ended. Back on shift." : "Break started.",
                }),
              );
            }
          }}
          onClockOut={async () => {
            const res = await dispatch(performClockOut());
            if (performClockOut.fulfilled.match(res)) {
              dispatch(
                showBanner({
                  tone: "success",
                  message: "Clocked out for today. Have a great evening!",
                }),
              );
            }
          }}
          onResetDemo={() => dispatch(performResetAttendance())}
        />
      </section>

      <section className="kpi-grid-4" aria-label="Key work metrics">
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
                {snapshot.kpis.workingDaysLeft}
                <span>days</span>
              </div>
            </div>
          </div>
          <div className="kpi-foot">{snapshot.kpis.workingDaysNote}</div>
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
                {snapshot.kpis.leavesAvailable}
                <span>days</span>
              </div>
            </div>
          </div>
          <div className="kpi-foot">{snapshot.kpis.leavesNote}</div>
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
                {snapshot.kpis.permissionHoursLeft}
                <span>hrs</span>
              </div>
            </div>
          </div>
          <div className="kpi-foot">{snapshot.kpis.permissionNote}</div>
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
          <div className="kpi-foot">{snapshot.kpis.hoursClockedNote}</div>
        </div>
      </section>

      <section className="dash-charts-row" aria-label="Attendance analytics">
        <AttendanceHoursChart
          activeRange={hoursRange}
          ranges={snapshot.ranges}
          onChangeRange={(range) => dispatch(setHoursRange(range))}
        />
        <AttendanceSummaryChart
          activeRange={summaryRange}
          ranges={snapshot.ranges}
          onChangeRange={(range) => dispatch(setSummaryRange(range))}
        />
      </section>

      <section className="dash-bottom-grid" aria-label="Schedule insights and company updates">
        <WorkScheduleCard
          attendance={snapshot.attendance}
          scheduledShift={snapshot.employee.scheduledShift}
        />

        <DashboardWidgetsRow
          announcements={snapshot.announcements}
          holidays={snapshot.upcomingHolidays}
          birthdays={snapshot.teamBirthdays}
          birthdayIndex={birthdayIndex}
          wishedIds={wishedIds}
          onChangeBirthday={(idx) => dispatch(setBirthdayIndex(idx))}
          onSendWish={(id, name) => {
            dispatch(sendBirthdayWish(id));
            dispatch(showBanner({ tone: "success", message: `Birthday wish sent to ${name}!` }));
          }}
        />
      </section>
    </div>
  );
}
