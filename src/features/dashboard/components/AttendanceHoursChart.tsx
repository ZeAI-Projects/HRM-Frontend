import { useState } from "react";
import type {
  AttendanceRangeKey,
  AttendanceRangeStats,
} from "@/features/dashboard/types/dashboard.types";
import { formatMinutesToHm } from "@/utils/formatters";

interface AttendanceHoursChartProps {
  activeRange: AttendanceRangeKey;
  ranges: Record<AttendanceRangeKey, AttendanceRangeStats>;
  onChangeRange: (range: AttendanceRangeKey) => void;
}

const RANGE_OPTIONS: { key: AttendanceRangeKey; label: string }[] = [
  { key: "5d", label: "Last 5 days" },
  { key: "3m", label: "Last 3 months" },
  { key: "12m", label: "Last 12 months" },
];

export function AttendanceHoursChart({
  activeRange,
  ranges,
  onChangeRange,
}: AttendanceHoursChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const current = ranges[activeRange];
  const barCount = current.bars.length;
  const peakHours = Math.max(0, ...current.bars.map((item) => item.hours));
  const colsStyle =
    barCount !== 5
      ? { gridTemplateColumns: `repeat(${barCount}, minmax(0, 1fr))` }
      : undefined;
  const totalMinutes = Math.round(
    current.bars.reduce((acc, item) => acc + item.hours * 60, 0),
  );
  const maxHours = 10;
  const targetLineBottom = `${(8 / maxHours) * 100}%`;

  return (
    <article className="panel-card card">
      <div className="panel-head">
        <div>
          <h3>Attendance hours</h3>
          <p>Daily hours clocked · {current.label}</p>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Attendance hours range">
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
        className={`bar-chart bar-chart--${barCount}`}
        role="img"
        aria-label={`Attendance hours bar chart for ${current.label}. Total ${formatMinutesToHm(totalMinutes)}.`}
      >
        <div className="bar-chart__plot">
          <div className="bar-chart__y-axis" aria-hidden="true">
            <span>10h</span>
            <span>8h</span>
            <span>6h</span>
            <span>4h</span>
          </div>

          <div
            className="bar-chart__target"
            style={{ bottom: targetLineBottom }}
            aria-hidden="true"
          >
            <span>8h daily target</span>
          </div>

          <div className="bar-chart__cols" style={colsStyle}>
            {current.bars.map((bar, idx) => {
              const heightPct = bar.hours > 0 ? Math.max(12, Math.min(100, (bar.hours / maxHours) * 100)) : 0;
              return (
                <div
                  key={bar.label}
                  className="bar-chart__col"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {hoveredIdx === idx && (
                    <div className="bar-tooltip" role="status">
                      {bar.label}: {bar.hours}h
                    </div>
                  )}
                  <span className="bar-chart__val">{bar.hours}h</span>
                  {heightPct > 0 && (
                    <div
                      className={`bar-chart__rect ${bar.hours > 0 && bar.hours === peakHours ? "is-peak" : ""}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bar-chart__x-axis" style={colsStyle}>
          {current.bars.map((bar) => (
            <span key={bar.label}>{bar.label}</span>
          ))}
        </div>
      </div>

      <div className="chart-foot">
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-dot legend-dot--purple" aria-hidden="true" />
            Hours recorded
          </span>
          <span className="legend-item">
            <span className="legend-dash" aria-hidden="true" />
            Daily target
          </span>
        </div>
        <strong style={{ color: "var(--color-heading)" }}>
          {activeRange === "5d" ? "Week total" : "Average period total"}: {formatMinutesToHm(totalMinutes)}
        </strong>
      </div>
    </article>
  );
}
