import { PlusIcon } from "@/assets/icons";
import type { AttendanceSessionState } from "@/features/dashboard/types/dashboard.types";

interface AttendanceStatusCardProps {
  attendance: AttendanceSessionState;
  scheduledShift: string;
  shiftLabel: string;
  busy: boolean;
  onClockIn: () => void;
  onToggleBreak: () => void;
  onClockOut: () => void;
  onResetDemo: () => void;
}

export function AttendanceStatusCard({
  attendance,
  scheduledShift,
  shiftLabel,
  busy,
  onClockIn,
  onToggleBreak,
  onClockOut,
  onResetDemo,
}: AttendanceStatusCardProps) {
  const { status, clockInTime, clockOutTime } = attendance;

  if (status === "before") {
    return (
      <section className="checkin-card card" aria-label="Attendance clock-in status">
        <div className="checkin-cols">
          <div className="checkin-col">
            <div className="checkin-status-label checkin-status-label--amber">
              <span className="status-dot status-dot--amber" aria-hidden="true" />
              <span>CHECK-IN STATUS</span>
            </div>
            <div className="checkin-val checkin-val--warn">Not clocked in</div>
            <div className="checkin-sub">Clock-in to start attendance</div>
          </div>

          <div className="checkin-col">
            <div className="checkin-status-label checkin-status-label--muted">
              <span>SCHEDULED SHIFT</span>
            </div>
            <div className="checkin-val">{scheduledShift}</div>
            <div className="checkin-sub">{shiftLabel}</div>
          </div>
        </div>

        <button
          type="button"
          className="btn-primary checkin-full-btn"
          onClick={onClockIn}
          disabled={busy}
        >
          <PlusIcon />
          <span>{busy ? "Clocking in..." : "Clock in to start your day"}</span>
        </button>
      </section>
    );
  }

  if (status === "checked-in" || status === "on-break") {
    const onBreak = status === "on-break";
    return (
      <section className="checkin-card card" aria-label="Active shift controls">
        <div className="checkin-cols">
          <div className="checkin-col">
            <div className="checkin-status-label checkin-status-label--green">
              <span className="status-dot status-dot--green" aria-hidden="true" />
              <span>Logged in today</span>
            </div>
            <div className="checkin-val">{clockInTime ?? scheduledShift}</div>
            <div className="checkin-sub">Clock-in time</div>
          </div>

          <div className="checkin-col">
            <div className="checkin-status-label checkin-status-label--muted">
              <span>CLOCK OUT</span>
            </div>
            <div className="checkin-val">Not yet</div>
            <div className="checkin-sub">Clock-out when done</div>
          </div>
        </div>

        <div className="checkin-actions">
          <button type="button" className="btn-danger-soft" onClick={onClockOut} disabled={busy}>
            Clock Out
          </button>
          <button
            type="button"
            className="btn-primary"
            style={{ height: 36 }}
            onClick={onToggleBreak}
            disabled={busy}
          >
            {onBreak ? "End Break" : "Take Break"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="checkin-card card" aria-label="Completed shift summary">
      <div className="checkin-cols">
        <div className="checkin-col">
          <div className="checkin-status-label checkin-status-label--green">
            <span className="status-dot status-dot--green" aria-hidden="true" />
            <span>Logged in today</span>
          </div>
          <div className="checkin-val">{clockInTime ?? scheduledShift}</div>
          <div className="checkin-sub">Clock-in time</div>
        </div>

        <div className="checkin-col">
          <div className="checkin-status-label checkin-status-label--amber">
            <span className="status-dot status-dot--amber" aria-hidden="true" />
            <span>Logged off today</span>
          </div>
          <div className="checkin-val">{clockOutTime ?? "05:42 PM"}</div>
          <div className="checkin-sub">Clock-out when done</div>
        </div>
      </div>

      <div className="checkin-done-strip">
        <span>
          Today&apos;s attendance: <strong>Completed, See you soon! &lt;3</strong>
        </span>
        <button type="button" className="checkin-reset-link" onClick={onResetDemo}>
          Reset
        </button>
      </div>
    </section>
  );
}
