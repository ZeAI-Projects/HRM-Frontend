import type { AttendanceSessionState } from "@/features/dashboard/types/dashboard.types";
import { calculateShiftProgress, formatMinutesToHm } from "@/utils/formatters";

interface WorkScheduleCardProps {
  attendance: AttendanceSessionState;
  scheduledShift: string;
}

export function WorkScheduleCard({ attendance, scheduledShift }: WorkScheduleCardProps) {
  const { status, todayMinutes, weeklyMinutesBase, dailyAvgMinutesBase, breakMinutes } =
    attendance;
  const isBefore = status === "before";
  const weeklyMinutes = weeklyMinutesBase + todayMinutes;
  const workdayCount = isBefore ? 4 : 5;
  const dailyAvgMinutes = isBefore
    ? dailyAvgMinutesBase
    : Math.round(weeklyMinutes / workdayCount);

  const progress = calculateShiftProgress(todayMinutes, 480);

  return (
    <article className="panel-card card">
      <div className="panel-head">
        <div>
          <h3>Work schedule insights</h3>
          <p>Your Weekly Hours Overview</p>
        </div>
        {!isBefore && (
          <span className="break-pill" aria-label={`Break time ${breakMinutes} minutes`}>
            Break · {breakMinutes}m
          </span>
        )}
      </div>

      <div className="schedule-tiles">
        <div className="schedule-tile">
          <div className="schedule-tile__label">TODAY SO FAR</div>
          <div className="schedule-tile__val">{formatMinutesToHm(todayMinutes)}</div>
          <div className="schedule-tile__sub">
            {isBefore ? "Shift not started" : "of 8h daily target"}
          </div>
        </div>

        <div className="schedule-tile">
          <div className="schedule-tile__label">DAILY AVERAGE</div>
          <div className="schedule-tile__val">{formatMinutesToHm(dailyAvgMinutes)}</div>
          <div className="schedule-tile__sub">Across {workdayCount} workdays</div>
        </div>

        <div className="schedule-tile">
          <div className="schedule-tile__label">WEEKLY HOURS</div>
          <div className="schedule-tile__val">{formatMinutesToHm(weeklyMinutes)}</div>
          <div className="schedule-tile__sub">
            {isBefore ? "Recorded Mon–Thu" : "Recorded Mon–Fri"}
          </div>
        </div>
      </div>

      <div className="schedule-progress-head">
        <span>{isBefore ? "Today's scheduled shift" : "Today's progress"}</span>
        <strong>
          {isBefore
            ? "Check in to begin tracking"
            : `${progress.percent}% · ${progress.remainingLabel} remaining`}
        </strong>
      </div>

      <div className="progress-track" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
      </div>

      <div className="info-strip">
        <span className="legend-dot legend-dot--purple" aria-hidden="true" />
        <span>
          {isBefore
            ? `No hours recorded today yet. Your schedule starts at ${scheduledShift}.`
            : "Attendance is still in progress; figures update as hours are recorded."}
        </span>
      </div>
    </article>
  );
}
