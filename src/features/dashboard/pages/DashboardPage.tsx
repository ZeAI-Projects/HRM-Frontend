import { useCallback, useEffect, useRef, useState } from "react";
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
import type {
  AttendanceRangeKey,
  AttendanceSessionState,
  DashboardSnapshot,
} from "@/features/dashboard/types/dashboard.types";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { formatMinutesToHm } from "@/utils/formatters";
import "./DashboardPage.css";

export interface DashboardExternalState {
  snapshot: DashboardSnapshot | null;
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  hoursRange: AttendanceRangeKey;
  summaryRange: AttendanceRangeKey;
  birthdayIndex: number;
  embedded?: boolean;
  onRetry: () => void;
  onClockIn: () => Promise<boolean>;
  onToggleBreak: (currentStatus: AttendanceSessionState["status"]) => Promise<boolean>;
  onClockOut: () => Promise<boolean>;
  onResetDemo: () => void;
  onChangeHoursRange: (range: AttendanceRangeKey) => void;
  onChangeSummaryRange: (range: AttendanceRangeKey) => void;
  onChangeBirthday: (index: number) => void;
}

export function DashboardPage({
  externalState,
}: {
  externalState?: DashboardExternalState;
} = {}) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [attendanceToast, setAttendanceToast] = useState<{
    id: number;
    message: string;
  } | null>(null);
  const attendanceToastId = useRef(0);

  const reduxDashboard = useAppSelector((s) => s.dashboard);
  const snapshot = externalState ? externalState.snapshot : reduxDashboard.snapshot;
  const loading = externalState ? externalState.loading : reduxDashboard.loading;
  const actionLoading = externalState
    ? externalState.actionLoading
    : reduxDashboard.actionLoading;
  const error = externalState ? externalState.error : reduxDashboard.error;
  const hoursRange = externalState
    ? externalState.hoursRange
    : reduxDashboard.hoursRange;
  const summaryRange = externalState
    ? externalState.summaryRange
    : reduxDashboard.summaryRange;
  const birthdayIndex = externalState
    ? externalState.birthdayIndex
    : reduxDashboard.birthdayIndex;

  const handleBirthdayChange = useCallback(
    (index: number) => {
      if (externalState) {
        externalState.onChangeBirthday(index);
      } else {
        dispatch(setBirthdayIndex(index));
      }
    },
    [dispatch, externalState],
  );
  const showAttendanceToast = useCallback((message: string) => {
    attendanceToastId.current += 1;
    setAttendanceToast({ id: attendanceToastId.current, message });
  }, []);
  const dismissAttendanceToast = useCallback(() => setAttendanceToast(null), []);

  useEffect(() => {
    if (!externalState) {
      dispatch(fetchDashboard());
    }
  }, [dispatch, externalState]);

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
        onAction={() =>
          externalState ? externalState.onRetry() : dispatch(fetchDashboard())
        }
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
    <div
      className={
        externalState?.embedded
          ? "dashboard-page dashboard-page--embedded"
          : "dashboard-page"
      }
    >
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
            const ok = externalState
              ? await externalState.onClockIn()
              : performClockIn.fulfilled.match(await dispatch(performClockIn()));
            if (ok) {
              showAttendanceToast("Clocked in at 09:00 AM.");
            }
          }}
          onToggleBreak={async () => {
            const wasBreak = snapshot.attendance.status === "on-break";
            const ok = externalState
              ? await externalState.onToggleBreak(snapshot.attendance.status)
              : performToggleBreak.fulfilled.match(
                  await dispatch(performToggleBreak()),
                );
            if (ok) {
              showAttendanceToast(
                wasBreak ? "Break ended. Back on shift." : "Break started.",
              );
            }
          }}
          onClockOut={async () => {
            const ok = externalState
              ? await externalState.onClockOut()
              : performClockOut.fulfilled.match(await dispatch(performClockOut()));
            if (ok) {
              showAttendanceToast(
                "Clocked out for today. Have a great evening!",
              );
            }
          }}
          onResetDemo={() =>
            externalState
              ? externalState.onResetDemo()
              : dispatch(performResetAttendance())
          }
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
          onChangeRange={(range) =>
            externalState
              ? externalState.onChangeHoursRange(range)
              : dispatch(setHoursRange(range))
          }
        />
        <AttendanceSummaryChart
          activeRange={summaryRange}
          ranges={snapshot.ranges}
          onChangeRange={(range) =>
            externalState
              ? externalState.onChangeSummaryRange(range)
              : dispatch(setSummaryRange(range))
          }
          summaryMode="present-leaves"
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
          onChangeBirthday={handleBirthdayChange}
        />
      </section>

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
