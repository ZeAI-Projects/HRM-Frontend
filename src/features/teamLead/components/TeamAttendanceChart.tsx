import type { AttendanceRangeKey } from "@/features/dashboard/types/dashboard.types";
import type { TeamAttendanceSeries } from "@/features/teamLead/types/teamLead.types";

interface TeamAttendanceChartProps {
  activeRange: AttendanceRangeKey;
  ranges: Record<AttendanceRangeKey, TeamAttendanceSeries>;
  scaleRatio?: number;
  onChangeRange: (range: AttendanceRangeKey) => void;
}

const RANGE_OPTIONS: { key: AttendanceRangeKey; label: string }[] = [
  { key: "5d", label: "Last 5 days" },
  { key: "3m", label: "Last 3 months" },
  { key: "12m", label: "Last 12 months" },
];

export function TeamAttendanceChart({
  activeRange,
  ranges,
  scaleRatio = 1,
  onChangeRange,
}: TeamAttendanceChartProps) {
  const current = ranges[activeRange];
  const adjustedMax = Math.max(4, Math.round(current.maxValue * scaleRatio));
  const step = Math.max(1, Math.ceil(adjustedMax / 4));
  const yMax = step * 4;
  const ticks = [yMax, step * 3, step * 2, step, 0];

  return (
    <article className="panel-card card tl-attendance-card">
      <div className="panel-head">
        <div>
          <h3>Team Attendance</h3>
          <p>Number of team members present</p>
        </div>

        <div
          className="segmented-tabs"
          role="tablist"
          aria-label="Team attendance range"
        >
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
      </div>

      <div
        className={`tl-bar-chart tl-bar-chart--${current.bars.length}`}
        role="img"
        aria-label={`Team attendance chart for ${current.label}`}
      >
        <div className="tl-bar-chart__body">
          <div className="tl-bar-chart__y-title" aria-hidden="true">
            Team members present
          </div>
          <div className="tl-bar-chart__y-axis" aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>

          <div className="tl-bar-chart__plot">
            <div className="tl-bar-chart__gridlines" aria-hidden="true">
              {ticks.map((tick) => (
                <div key={tick} className="tl-bar-chart__gridline" />
              ))}
            </div>

            <div
              className="tl-bar-chart__cols"
              style={{
                gridTemplateColumns: `repeat(${current.bars.length}, minmax(0, 1fr))`,
              }}
            >
              {current.bars.map((bar, idx) => {
                const count = Math.min(
                  yMax,
                  Math.max(0, Math.round(bar.presentCount * scaleRatio)),
                );
                const heightPct =
                  yMax > 0 && count > 0
                    ? Math.min(100, Number(((count / yMax) * 100).toFixed(2)))
                    : 0;
                const isLatest = idx === current.bars.length - 1;
                return (
                  <div key={bar.label} className="tl-bar-chart__col">
                    <span
                      className="tl-bar-chart__val"
                      style={{ bottom: `calc(${heightPct}% + 6px)` }}
                    >
                      {count}
                    </span>
                    <div
                      className={`tl-bar-chart__rect ${isLatest ? "is-current" : ""}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div
          className="tl-bar-chart__x-labels"
          style={{
            gridTemplateColumns: `repeat(${current.bars.length}, minmax(0, 1fr))`,
          }}
        >
          {current.bars.map((bar) => (
            <span key={bar.label}>{bar.label}</span>
          ))}
        </div>
        <div className="tl-bar-chart__x-title">{current.xAxisLabel}</div>
      </div>
    </article>
  );
}
