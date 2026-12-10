import type {
  AttendanceRangeKey,
  AttendanceRangeStats,
} from "@/features/dashboard/types/dashboard.types";

interface AttendanceSummaryChartProps {
  activeRange: AttendanceRangeKey;
  ranges: Record<AttendanceRangeKey, AttendanceRangeStats>;
  onChangeRange: (range: AttendanceRangeKey) => void;
}

const RANGE_OPTIONS: { key: AttendanceRangeKey; label: string }[] = [
  { key: "5d", label: "Last 5 days" },
  { key: "3m", label: "Last 3 months" },
  { key: "12m", label: "Last 12 months" },
];

export function AttendanceSummaryChart({
  activeRange,
  ranges,
  onChangeRange,
}: AttendanceSummaryChartProps) {
  const current = ranges[activeRange];
  const total = Math.max(1, current.presentDays + current.onLeaveDays + current.absentDays);
  const presentDeg = (current.presentDays / total) * 360;
  const leaveDeg = presentDeg + (current.onLeaveDays / total) * 360;

  const ringGradient = `conic-gradient(
    #7038DF 0deg ${presentDeg}deg,
    #C4B5FD ${presentDeg}deg ${leaveDeg}deg,
    #E5E1F2 ${leaveDeg}deg 360deg
  )`;

  return (
    <article className="panel-card card">
      <div className="panel-head">
        <div>
          <h3>Attendance summary</h3>
          <p>Attendance breakdown · {current.label}</p>
        </div>
      </div>

      <div className="segmented-tabs segmented-tabs--full" role="tablist" aria-label="Attendance summary range">
        {RANGE_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={activeRange === opt.key}
            className={`seg-btn ${activeRange === opt.key ? "is-active" : ""}`}
            onClick={() => onChangeRange(opt.key)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="donut-layout">
        <div className="donut-stats">
          <div className="donut-stat-row">
            <span className="legend-dot legend-dot--primary" aria-hidden="true" />
            <span className="donut-stat-label">Present</span>
            <strong>{current.presentDays} days</strong>
          </div>
          <div className="donut-stat-row">
            <span className="legend-dot legend-dot--soft" aria-hidden="true" />
            <span className="donut-stat-label">On leave</span>
            <strong>{current.onLeaveDays} days</strong>
          </div>
          <div className="donut-stat-row">
            <span className="legend-dot legend-dot--muted" aria-hidden="true" />
            <span className="donut-stat-label">Absent</span>
            <strong>{current.absentDays} days</strong>
          </div>
        </div>

        <div
          className="donut-ring"
          style={{ background: ringGradient }}
          role="img"
          aria-label={`Attendance summary: ${current.presentDays} days present, ${current.onLeaveDays} days on leave, ${current.absentDays} days absent out of ${current.totalWorkdays} workdays.`}
        >
          <div className="donut-ring__hole">
            <strong>{current.totalWorkdays}</strong>
            <span>workdays</span>
          </div>
        </div>
      </div>

      <div className="summary-foot">
        <div>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--color-text-secondary)" }}>
            On-time clock-ins
          </div>
          <div style={{ fontSize: "11.5px", color: "var(--color-text-light)", marginTop: 2 }}>
            {current.summaryNote}
          </div>
        </div>
        <strong style={{ color: "var(--color-green-text)", fontSize: "14px", whiteSpace: "nowrap" }}>
          {current.onTimeClockIns} of {current.onTimeTotal}
        </strong>
      </div>
    </article>
  );
}
