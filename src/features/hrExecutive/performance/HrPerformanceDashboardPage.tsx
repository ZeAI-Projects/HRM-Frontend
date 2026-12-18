import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  BarChartSquareIcon,
  CalendarIcon,
  TrendLineIcon,
} from "@/assets/icons";
import { PageBackButton } from "@/components/common/PageBackButton";
import { getDashboardRouteForRole } from "@/features/authentication/roles";
import {
  BreakdownCard,
  FeedbackIcon,
  SectionHeading,
  TrendChart,
} from "@/features/performance/pages/PerformancePage";
import { performanceDashboardService } from "@/features/performance/services/performanceDashboardService";
import type {
  PerformanceDashboardData,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";
import { useAppSelector } from "@/hooks/useAppSelector";
import "@/features/performance/pages/PerformancePage.css";
import "./hrPerformance.css";

interface FilterOption {
  name: string;
  id: string;
  detail?: string;
}

function PerformanceMultiSelect({
  title,
  noun,
  options,
  selected,
  onChange,
  searchPlaceholder,
}: {
  title: string;
  noun: string;
  options: FilterOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  searchPlaceholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState(selected);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const visibleOptions = options.filter((option) =>
    `${option.name} ${option.id}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="performance-dashboard__multi-select" ref={rootRef}>
      <button
        type="button"
        className="performance-dashboard__multi-select-trigger"
        aria-label={`${title}: ${selected.length} ${noun} selected`}
        aria-expanded={open}
        onClick={() => {
          setDraft(selected);
          setOpen((value) => !value);
        }}
      >
        <span>
          {selected.length} {noun}
        </span>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="m5 7 5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div className="performance-dashboard__multi-select-menu">
          <label className="performance-dashboard__multi-select-search">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4 4" />
            </svg>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
            />
          </label>
          <div className="performance-dashboard__multi-select-options">
            {visibleOptions.map((option) => (
              <label key={option.name}>
                <input
                  type="checkbox"
                  checked={draft.includes(option.name)}
                  onChange={() =>
                    setDraft((current) =>
                      current.includes(option.name)
                        ? current.filter((name) => name !== option.name)
                        : [...current, option.name],
                    )
                  }
                />
                <span className="performance-dashboard__multi-select-avatar">
                  {option.id.slice(0, 2).toUpperCase()}
                </span>
                <strong>{option.name}</strong>
                <small>{option.detail ?? option.id}</small>
              </label>
            ))}
            {visibleOptions.length === 0 && <p>No matches.</p>}
          </div>
          <footer>
            <button
              type="button"
              onClick={() => setDraft(options.map((option) => option.name))}
            >
              Select all
            </button>
            <button type="button" onClick={() => setDraft([])}>
              Clear
            </button>
            <button
              type="button"
              className="is-apply"
              onClick={() => {
                onChange(draft);
                setSearch("");
                setOpen(false);
              }}
            >
              Apply
            </button>
          </footer>
        </div>
      )}
    </div>
  );
}

const OVERVIEW_MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const OVERVIEW_MONTHS_12 = [
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  ...OVERVIEW_MONTHS,
];

const HR_OVERVIEW = {
  trend: [68, 70, 72, 74, 76, 75, 73, 77, 81, 74, 77, 88],
  employeePerformance: [5.4, 5.6, 5.7, 5.8, 5.9, 5.7, 5.8, 6.1, 6.4, 6.0, 6.2, 6.4],
  productivity: [2.7, 2.8, 2.9, 3.0, 3.1, 3.2, 3.0, 3.1, 3.3, 2.9, 3.1, 3.0],
  accountability: [1.9, 2.0, 2.1, 2.2, 2.1, 2.2, 2.2, 2.3, 2.4, 2.2, 2.3, 2.4],
  quality: [1.9, 2.0, 2.1, 2.2, 2.1, 2.2, 2.2, 2.3, 2.4, 2.2, 2.3, 2.4],
  leadership: [1.2, 1.3, 1.4, 1.5, 1.4, 1.6, 1.4, 1.5, 1.6, 1.4, 1.4, 1.7],
};

const TEAM_LEAD_OVERVIEW = {
  trend: [67, 69, 71, 73, 75, 74, 72, 76, 81, 74, 77, 88],
  attendance: [1.5, 1.6, 1.7, 1.7, 1.8, 1.7, 1.6, 1.7, 1.8, 1.6, 1.7, 2.0],
  employeePerformance: [5.2, 5.4, 5.5, 5.6, 5.7, 5.5, 5.6, 5.9, 6.2, 5.8, 5.9, 6.1],
  productivity: [2.7, 2.8, 3.0, 2.9, 3.1, 3.0, 3.0, 3.2, 3.4, 3.0, 3.1, 3.2],
  accountability: [1.9, 2.0, 2.1, 2.0, 2.2, 2.1, 2.1, 2.2, 2.4, 2.2, 2.3, 2.4],
  quality: [1.9, 2.0, 2.1, 2.0, 2.2, 2.1, 2.1, 2.2, 2.4, 2.2, 2.3, 2.4],
  leadership: [2.0, 2.1, 2.2, 2.1, 2.3, 2.2, 2.2, 2.3, 2.4, 2.3, 2.4, 2.4],
};

type TrendCategory = { label: string; key: string; max: number };

const HR_TREND_CATEGORIES: readonly TrendCategory[] = [
  { label: "Overall Dept Emp Performance", key: "employeePerformance", max: 8 },
  { label: "Dept Productivity & Target Achievement", key: "productivity", max: 4 },
  { label: "Team Leader Performance & Accountability", key: "accountability", max: 3 },
  { label: "Dept Quality & Operational Efficiency", key: "quality", max: 3 },
  { label: "Leadership, Planning & Emp Development", key: "leadership", max: 2 },
];

const TEAM_LEAD_TREND_CATEGORIES: readonly TrendCategory[] = [
  { label: "Team Employee Performance", key: "employeePerformance", max: 8 },
  { label: "Team Productivity & Target", key: "productivity", max: 4 },
  { label: "Team Quality & Errors", key: "quality", max: 3 },
  { label: "Team Attendance & Discipline", key: "attendance", max: 2 },
  { label: "Team Management & Development", key: "leadership", max: 3 },
];

const HR_OCTOBER_SCORES = [7, 3, 3, 2.5, 2];
const TEAM_LEAD_OCTOBER_SCORES = [7, 3, 3, 2, 2.5];

const RESOURCE_OFFSETS: Record<string, number> = {
  "Maya Chen": 0.1,
  "John Doe": -0.1,
  "Arjun Nair": 0.2,
  "Sneha Kulkarni": -0.2,
  "Neha Kapoor": 0.35,
};

const formatScore = (value: number) => String(Number(value.toFixed(1)));

type TrendTooltipDetail = {
  heading: string;
  total: string;
  percent: string;
  rows: { label: string; score: string; percent: string }[];
};

function buildTrendDetail(
  source: Record<string, number[]>,
  categories: readonly TrendCategory[],
  latestScores: number[],
  index: number,
  period: PerformancePeriod,
  displayedPercent?: number,
): TrendTooltipDetail {
  const offset = source.trend.length - Number(period) + index;
  const percent = displayedPercent ?? source.trend[offset];
  const label = OVERVIEW_MONTHS_12.slice(-Number(period))[index];
  const year = label === "Nov" || label === "Dec" ? 2025 : 2026;
  const isLatest = offset === source.trend.length - 1;
  const totalScore = (percent / 100) * 20;
  let scores: number[];
  if (isLatest) {
    scores = latestScores;
  } else {
    const raw = categories.map((category) => source[category.key][offset]);
    const factor = totalScore / raw.reduce((sum, value) => sum + value, 0);
    scores = raw.map((value, i) =>
      Math.min(categories[i].max, Math.round(value * factor * 10) / 10),
    );
  }
  return {
    heading: `${label} ${year}`,
    total: `PACE-20 · ${formatScore(isLatest ? scores.reduce((sum, v) => sum + v, 0) : totalScore)} / 20`,
    percent: `${Math.round(percent)}%`,
    rows: categories.map((category, i) => ({
      label: category.label,
      score: `${formatScore(scores[i])} / ${category.max}`,
      percent: `${Math.round((scores[i] / 20) * 100)}%`,
    })),
  };
}

function ExecutiveKpi({
  title,
  value,
  note,
  icon,
}: {
  title: ReactNode;
  value: string;
  note?: string;
  icon: ReactNode;
}) {
  return (
    <article className="performance-dashboard__executive-kpi card">
      <span>{icon}</span>
      <div>
        <h2>{title}</h2>
      </div>
      <strong>{value}</strong>
      {note && <p>{note}</p>}
    </article>
  );
}

function ScoreMetricCard({
  title,
  subtitle,
  values,
  months,
  max,
  min = 0,
  suffix = "",
  averageSuffix,
  kind,
  axisTicks = 4,
  wide = false,
  trendDetail,
}: {
  title: string;
  subtitle: string;
  values: number[];
  months: string[];
  max: number;
  min?: number;
  suffix?: string;
  averageSuffix?: string;
  kind: "bar" | "line" | "lollipop" | "area";
  axisTicks?: number;
  wide?: boolean;
  trendDetail?: (index: number) => TrendTooltipDetail;
}) {
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState({ left: 0, top: 0 });
  const activate = (index: number, target: Element) => {
    setActive(index);
    if (!trendDetail || !wrapRef.current) return;
    const bar = target.getBoundingClientRect();
    const cardWidth = 340;
    const cardHeight = 210;
    const fitsRight = bar.right + 10 + cardWidth <= window.innerWidth - 8;
    setAnchor({
      left: Math.max(8, fitsRight ? bar.right + 10 : bar.left - 10 - cardWidth),
      top: Math.max(8, Math.min(bar.top - 24, window.innerHeight - cardHeight - 8)),
    });
  };
  const width = wide ? 520 : 400;
  const left = 34;
  const right = wide ? 510 : 390;
  const top = 18;
  const bottom = 132;
  const x = (index: number) =>
    left + (values.length <= 1 ? 0 : (index / (values.length - 1)) * (right - left));
  const y = (value: number) =>
    bottom - ((value - min) / (max - min)) * (bottom - top);
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const average =
    values.reduce((sum, v) => sum + v, 0) / Math.max(values.length, 1);
  const gradientId = `hr-score-area-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <article className="performance-dashboard__executive-chart card">
      <header>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </header>
      <div className="performance-dashboard__executive-chart-wrap" ref={wrapRef}>
        <svg
          viewBox={`0 0 ${width} 164`}
          role="group"
          aria-label={`${title}, average ${average.toFixed(1)}${averageSuffix ?? ""}`}
          onMouseLeave={() => setActive(null)}
        >
          {Array.from({ length: axisTicks + 1 }, (_, step) => {
            const value = min + ((max - min) * step) / axisTicks;
            const yPosition = y(value);
            return (
              <g key={step}>
                <line
                  x1={left}
                  x2={right}
                  y1={yPosition}
                  y2={yPosition}
                  className="performance-dashboard__executive-gridline"
                />
                <text
                  x="23"
                  y={yPosition + 3}
                  textAnchor="end"
                  className="performance-dashboard__executive-axis"
                >
                  {Number(value.toFixed(1))}
                  {suffix}
                </text>
              </g>
            );
          })}
          {kind === "area" && (
            <>
              <defs>
                <linearGradient
                  id={gradientId}
                  x1="0"
                  y1={top}
                  x2="0"
                  y2={bottom}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0" stopColor="#743de3" stopOpacity=".28" />
                  <stop offset="1" stopColor="#743de3" stopOpacity=".02" />
                </linearGradient>
              </defs>
              <polygon
                points={`${left},${bottom} ${points} ${right},${bottom}`}
                fill={`url(#${gradientId})`}
              />
            </>
          )}
          {kind === "bar" &&
            values.map((value, index) => {
              const barWidth = wide ? 40 : 32;
              return (
                <rect
                  key={index}
                  x={x(index) - barWidth / 2}
                  y={y(value)}
                  width={barWidth}
                  height={bottom - y(value)}
                  rx="5"
                  className={`performance-dashboard__executive-bar${active === index ? " is-active" : ""}`}
                  onMouseEnter={(e) => activate(index, e.currentTarget)}
                  onFocus={(e) => activate(index, e.currentTarget)}
                  onClick={(e) => activate(index, e.currentTarget)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${months[index]}: ${value}${suffix}`}
                />
              );
            })}
          {(kind === "line" || kind === "area") && (
            <polyline points={points} className="performance-dashboard__executive-line" />
          )}
          {kind === "lollipop" &&
            values.map((value, index) => (
              <g
                key={index}
                role="button"
                tabIndex={0}
                aria-label={`${months[index]}: ${value}${averageSuffix ?? ""}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
              >
                <line
                  x1={x(index)}
                  x2={x(index)}
                  y1={y(value)}
                  y2={bottom}
                  className="performance-dashboard__executive-lollipop"
                />
                <circle
                  cx={x(index)}
                  cy={y(value)}
                  r={active === index ? 6 : 5}
                  className="performance-dashboard__executive-point"
                />
              </g>
            ))}
          {(kind === "line" || kind === "area") &&
            values.map((value, index) => (
              <g
                key={index}
                role="button"
                tabIndex={0}
                aria-label={`${months[index]}: ${value}${averageSuffix ?? ""}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
              >
                <circle
                  cx={x(index)}
                  cy={y(value)}
                  r={active === index ? 6 : 4}
                  className="performance-dashboard__executive-point"
                />
              </g>
            ))}
          {kind === "bar" &&
            values.map((value, index) => (
              <text
                key={`label-${index}`}
                x={x(index)}
                y={y(value) - 7}
                textAnchor="middle"
                className="performance-dashboard__executive-value"
              >
                {value}
                {suffix}
              </text>
            ))}
          {months.map((month, index) => (
            <text
              key={`${month}-${index}`}
              x={x(index)}
              y="153"
              textAnchor="middle"
              className="performance-dashboard__executive-axis"
            >
              {month}
            </text>
          ))}
          {active !== null && !(trendDetail && kind === "bar") && (
            <g className="performance-dashboard__executive-tooltip">
              <rect
                x={Math.max(35, Math.min(x(active) - 40, 315))}
                y={Math.max(0, y(values[active]) - 29)}
                width="82"
                height="21"
                rx="6"
              />
              <text
                x={Math.max(76, Math.min(x(active) + 1, 356))}
                y={Math.max(14, y(values[active]) - 15)}
                textAnchor="middle"
              >
                {months[active]} · {values[active]}
                {suffix || averageSuffix}
              </text>
            </g>
          )}
        </svg>
        {trendDetail && kind === "bar" && active !== null && (() => {
          const detail = trendDetail(active);
          return (
            <div
              className="performance-dashboard__trend-hover"
              role="tooltip"
              style={{ left: `${anchor.left}px`, top: `${anchor.top}px` }}
            >
              <span className="performance-dashboard__trend-hover-month">
                {detail.heading}
              </span>
              <div className="performance-dashboard__trend-hover-head">
                <strong>{detail.total}</strong>
                <b>{detail.percent}</b>
              </div>
              <ul>
                {detail.rows.map((row) => (
                  <li key={row.label}>
                    <span>{row.label}</span>
                    <em>{row.score}</em>
                    <b>{row.percent}</b>
                  </li>
                ))}
              </ul>
            </div>
          );
        })()}
      </div>
      <footer>
        {months.length}-month average {average.toFixed(1)} {averageSuffix ?? suffix}
      </footer>
    </article>
  );
}

function RadarBreakdownCard() {
  const rows = [
    ["Department Employee Performance", 6.4, 8],
    ["Department Productivity", 3, 4],
    ["Team Leader Accountability", 2.5, 3],
    ["Quality & Efficiency", 2.4, 3],
    ["Leadership & Development", 1.7, 2],
  ] as const;
  const centerX = 140;
  const centerY = 110;
  const radius = 77;
  const radarPoints = (scale: number) =>
    rows
      .map((_, index) => {
        const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length;
        return `${centerX + Math.cos(angle) * radius * scale},${centerY + Math.sin(angle) * radius * scale}`;
      })
      .join(" ");
  const scorePoints = rows
    .map(([, value, max], index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length;
      return `${centerX + Math.cos(angle) * radius * (value / max)},${centerY + Math.sin(angle) * radius * (value / max)}`;
    })
    .join(" ");

  return (
    <article className="performance-dashboard__radar-card card">
      <header>
        <h2>Oct 2026 score breakdown</h2>
        <p>Radar · each axis shown as % of its maximum</p>
      </header>
      <div className="performance-dashboard__radar-layout">
        <svg
          viewBox="0 0 280 220"
          role="img"
          aria-label="October performance category radar chart"
        >
          {[0.25, 0.5, 0.75, 1].map((scale) => (
            <polygon
              key={scale}
              points={radarPoints(scale)}
              className="performance-dashboard__radar-grid"
            />
          ))}
          {rows.map((_, index) => {
            const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length;
            return (
              <line
                key={index}
                x1={centerX}
                y1={centerY}
                x2={centerX + Math.cos(angle) * radius}
                y2={centerY + Math.sin(angle) * radius}
                className="performance-dashboard__radar-grid"
              />
            );
          })}
          <polygon points={scorePoints} className="performance-dashboard__radar-score" />
          {rows.map((row, index) => {
            const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length;
            return (
              <circle
                key={row[0]}
                cx={centerX + Math.cos(angle) * radius * (row[1] / row[2])}
                cy={centerY + Math.sin(angle) * radius * (row[1] / row[2])}
                r="3.5"
                className="performance-dashboard__radar-dot"
              />
            );
          })}
          <text x="140" y="13" textAnchor="middle" className="performance-dashboard__radar-label">
            Employees
          </text>
          <text x="275" y="83" textAnchor="end" className="performance-dashboard__radar-label">
            Productivity
          </text>
          <text x="190" y="211" textAnchor="middle" className="performance-dashboard__radar-label">
            TL accountability
          </text>
          <text x="90" y="211" textAnchor="middle" className="performance-dashboard__radar-label">
            Quality
          </text>
          <text x="5" y="83" textAnchor="start" className="performance-dashboard__radar-label">
            Leadership
          </text>
        </svg>
        <dl>
          {rows.map(([label, score, max]) => (
            <div key={label}>
              <dt>
                {label === "Department Employee Performance"
                  ? "Dept Employee Performance"
                  : label === "Department Productivity"
                    ? "Dept Productivity"
                    : label}
              </dt>
              <dd>
                {score} / {max}
              </dd>
            </div>
          ))}
          <div className="is-total">
            <dt>Total</dt>
            <dd>16.0 / 20</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

function LeadershipDonut({
  title = "Leadership, Planning & Development",
  value,
  average,
}: {
  title?: string;
  value: number;
  average: number[];
}) {
  const mean = average.reduce((sum, score) => sum + score, 0) / average.length;
  return (
    <article className="performance-dashboard__executive-chart performance-dashboard__donut-card card">
      <header>
        <h2>{title}</h2>
        <p>Donut · this month's score out of 2</p>
      </header>
      <div
        className="performance-dashboard__donut"
        style={{ "--donut-progress": `${(value / 2) * 100}%` } as React.CSSProperties}
      >
        <strong>{value.toFixed(1)}/2</strong>
        <span>Oct 2026</span>
      </div>
      <footer>6-month average {mean.toFixed(1)} / 2</footer>
    </article>
  );
}

function TeamLeadersCard() {
  const leaders = [
    ["Maya Chen", "15.3", "15.7", "Good"],
    ["Alex Martin", "16.4", "16.9", "Excellent"],
    ["Divya Menon", "14.2", "14.5", "Good"],
  ];
  return (
    <article className="performance-dashboard__team-leaders card">
      <header>
        <h2>Team Leaders under me</h2>
        <p>Oct 2026 leadership score</p>
      </header>
      <table>
        <thead>
          <tr>
            <th>Leader</th>
            <th>Team avg</th>
            <th>Score</th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {leaders.map(([name, avg, score, rating]) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{avg}</td>
              <td>{score}</td>
              <td>{rating}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}

function FeedbackSummary() {
  return (
    <section
      className="performance-dashboard__feedback card"
      aria-labelledby="hr-latest-feedback-title"
    >
      <SectionHeading
        icon={<FeedbackIcon />}
        title="Latest feedback"
        subtitle="Review month: October 2026."
        id="hr-latest-feedback-title"
      />
      <span className="performance-dashboard__completed">Completed</span>
      <div className="performance-dashboard__feedback-grid">
        <article>
          <h3>MANAGING DIRECTOR</h3>
          <p>
            Department results improved against last month. Focus on closing the
            gap in Team Leader accountability for the lowest scoring team.
          </p>
        </article>
        <article>
          <h3>VALIDATION</h3>
          <p>
            Department scores were verified against records. Documented coaching
            is needed for members with consistently low scores.
          </p>
        </article>
      </div>
    </section>
  );
}

function periodDateRange(period: PerformancePeriod) {
  if (period === "12") return "Nov 2025 to Oct 2026";
  if (period === "3") return "Aug to Oct 2026";
  return "May to Oct 2026";
}

function adjustDashboardForResources(
  data: PerformanceDashboardData,
  selected: string[],
): PerformanceDashboardData {
  const averageOffset =
    selected.reduce((sum, name) => sum + (RESOURCE_OFFSETS[name] ?? 0), 0) /
    selected.length;
  return {
    ...data,
    months: data.months.map((month) => ({
      ...month,
      pacePercentage: Math.max(
        0,
        Math.min(100, Math.round(month.pacePercentage + averageOffset * 10)),
      ),
      attendance: Math.max(
        0,
        Math.min(5, Number((month.attendance + averageOffset).toFixed(1))),
      ),
      punctuality: Math.max(
        0,
        Math.min(5, Number((month.punctuality + averageOffset).toFixed(1))),
      ),
      delivery: Math.max(
        0,
        Math.min(5, Number((month.delivery + averageOffset).toFixed(1))),
      ),
      quality: Math.max(
        0,
        Math.min(5, Number((month.quality + averageOffset).toFixed(1))),
      ),
    })),
  };
}

export function HrPerformanceDashboardPage() {
  const user = useAppSelector((state) => state.auth.session.user);
  const backRoute = getDashboardRouteForRole(user.demoRole);
  const [period, setPeriod] = useState<PerformancePeriod>("6");
  const [audience, setAudience] = useState<"my" | "team-leads" | "employees">(
    "my",
  );
  const [selectedLeads, setSelectedLeads] = useState([
    "Maya Chen",
    "Divya Menon",
  ]);
  const [selectedResources, setSelectedResources] = useState([
    "Maya Chen",
    "John Doe",
    "Arjun Nair",
    "Sneha Kulkarni",
  ]);
  const [dashboard, setDashboard] = useState<PerformanceDashboardData | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    setError(null);
    performanceDashboardService
      .getDashboard(period)
      .then((result) => {
        if (active) setDashboard(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load the performance dashboard.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [period, reloadCount]);

  const months = OVERVIEW_MONTHS_12.slice(-Number(period));
  const series = (values: number[]) => values.slice(-Number(period));
  const isLoading = !error && dashboard?.period !== period;
  const employeeDashboard =
    dashboard?.period === period && selectedResources.length > 0
      ? adjustDashboardForResources(dashboard, selectedResources)
      : null;

  return (
    <div className="performance-page performance-dashboard">
      <header className="performance-dashboard__heading">
        <PageBackButton to={backRoute} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Performance Dashboard</h1>
          <p>Track your monthly PACE-20 score and feedback from HR.</p>
        </div>
      </header>

      <div className="performance-dashboard__audience-row">
        <nav
          className="performance-dashboard__audience-tabs"
          aria-label="Performance dashboard view"
        >
          {(
            [
              ["my", "My Dashboard"],
              ["team-leads", "Team Lead Dashboard"],
              ["employees", "Employee Dashboard"],
            ] as const
          ).map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={audience === value ? "is-active" : ""}
              aria-current={audience === value ? "page" : undefined}
              onClick={() => setAudience(value)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="performance-dashboard__audience-controls">
          {audience === "team-leads" && (
            <PerformanceMultiSelect
              title="Team Leads"
              noun="team leads"
              options={[
                { name: "Maya Chen", id: "ZeAI002", detail: "12 resources" },
                { name: "Alex Martin", id: "AM", detail: "9 resources" },
                { name: "Karthik S", id: "KS", detail: "8 resources" },
                { name: "Divya Menon", id: "DM", detail: "10 resources" },
              ]}
              selected={selectedLeads}
              onChange={setSelectedLeads}
              searchPlaceholder="Search team lead"
            />
          )}
          {audience === "employees" && (
            <PerformanceMultiSelect
              title="Resources"
              noun="resources"
              options={[
                { name: "Maya Chen", id: "ZeAI002" },
                { name: "John Doe", id: "ZeAI001" },
                { name: "Arjun Nair", id: "ZeAI005" },
                { name: "Sneha Kulkarni", id: "ZeAI006" },
                { name: "Neha Kapoor", id: "ZeAI007" },
              ]}
              selected={selectedResources}
              onChange={setSelectedResources}
              searchPlaceholder="Search name or employee ID"
            />
          )}
          <div
            className="performance-dashboard__periods"
            role="group"
            aria-label="Reporting period"
          >
            {(["3", "6", "12"] as const).map((range) => (
              <button
                type="button"
                className={period === range ? "is-active" : ""}
                aria-pressed={period === range}
                key={range}
                onClick={() => setPeriod(range)}
              >
                Last {range} months
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading && (
        <p className="performance-dashboard__status" role="status">
          Loading performance dashboard…
        </p>
      )}
      {error && (
        <div className="performance-dashboard__error" role="alert">
          <p>Unable to load the performance dashboard: {error}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setReloadCount((c) => c + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {audience === "my" && (
        <div className="performance-dashboard__executive-view">
          <section
            className="performance-dashboard__executive-kpis"
            aria-label="HR performance summary"
          >
            <ExecutiveKpi
              title={
                <>
                  Performance
                  <br />
                  percentage
                </>
              }
              value="88%"
              note="PACE-20 · 17.5 / 20"
              icon={<BarChartSquareIcon />}
            />
            <ExecutiveKpi
              title={
                <>
                  Department average
                  <br />
                  PACE-20
                </>
              }
              value="80%"
              icon={<TrendLineIcon />}
            />
            <ExecutiveKpi
              title={
                <>
                  Attendance
                  <br />
                  percentage
                </>
              }
              value="94%"
              note={`For last ${period} months`}
              icon={<CalendarIcon />}
            />
          </section>
          <div className="performance-dashboard__executive-main-grid">
            <ScoreMetricCard
              title="Performance trend"
              subtitle={`Monthly manager PACE-20 percentage, ${periodDateRange(period)}.`}
              values={series(HR_OVERVIEW.trend)}
              months={months}
              max={100}
              suffix="%"
              kind="bar"
              axisTicks={5}
              wide
              trendDetail={(index) =>
                buildTrendDetail(
                  HR_OVERVIEW,
                  HR_TREND_CATEGORIES,
                  HR_OCTOBER_SCORES,
                  index,
                  period,
                )
              }
            />
            <RadarBreakdownCard />
          </div>
          <section
            className="performance-dashboard__executive-chart-grid"
            aria-label="Department performance metrics"
          >
            <ScoreMetricCard
              title="Department Employee Performance"
              subtitle="Line · out of 8 (axis starts at 4)"
              values={series(HR_OVERVIEW.employeePerformance)}
              months={months}
              max={8}
              min={4}
              kind="line"
              averageSuffix="/ 8"
            />
            <ScoreMetricCard
              title="Department Productivity"
              subtitle="Bar · out of 4 (axis starts at 0)"
              values={series(HR_OVERVIEW.productivity)}
              months={months}
              max={4}
              kind="bar"
              averageSuffix="/ 4"
            />
            <ScoreMetricCard
              title="Team Leader Accountability"
              subtitle="Lollipop · out of 3 (axis starts at 1.5)"
              values={series(HR_OVERVIEW.accountability)}
              months={months}
              max={3}
              min={1.5}
              kind="lollipop"
              averageSuffix="/ 3"
            />
            <ScoreMetricCard
              title="Quality & Operational Efficiency"
              subtitle="Area · out of 3 (axis starts at 1.5)"
              values={series(HR_OVERVIEW.quality)}
              months={months}
              max={3}
              min={1.5}
              kind="area"
              averageSuffix="/ 3"
            />
            <LeadershipDonut
              value={series(HR_OVERVIEW.leadership).at(-1) ?? 1.7}
              average={series(HR_OVERVIEW.leadership)}
            />
            <TeamLeadersCard />
          </section>
          <FeedbackSummary />
        </div>
      )}

      {audience === "team-leads" &&
        (selectedLeads.length > 0 ? (
          (() => {
            const leadOffset =
              selectedLeads.reduce(
                (sum, name) =>
                  sum +
                  ({
                    "Maya Chen": 0.1,
                    "Alex Martin": 0.3,
                    "Karthik S": -0.3,
                    "Divya Menon": -0.1,
                  }[name] ?? 0),
                0,
              ) / selectedLeads.length;
            const leadSeries = (values: number[]) =>
              series(values).map((v) =>
                Number(Math.max(0, v + leadOffset).toFixed(1)),
              );
            const scoreBreakdownRows = [
              ["Team Employee Performance", "6.1 / 8", "38.1%"],
              ["Team Productivity", "3.2 / 4", "16.0%"],
              ["Team Quality & Errors", "2.4 / 3", "15.0%"],
              ["Team Attendance & Discipline", "1.6 / 2", "10.0%"],
              ["Team Mgmt & Development", "2.4 / 3", "15.0%"],
            ];
            return (
              <div className="performance-dashboard__executive-view">
                <section
                  className="performance-dashboard__executive-kpis"
                  aria-label="Team lead performance summary"
                >
                  <ExecutiveKpi
                    title={
                      <>
                        Performance
                        <br />
                        percentage
                      </>
                    }
                    value="88%"
                    note="PACE-20 · 17.5 / 20"
                    icon={<BarChartSquareIcon />}
                  />
                  <ExecutiveKpi
                    title={
                      <>
                        Productivity
                        <br />
                        percentage
                      </>
                    }
                    value="80%"
                    note="From Production / Delivery · 4 / 5"
                    icon={<TrendLineIcon />}
                  />
                  <ExecutiveKpi
                    title={
                      <>
                        Attendance
                        <br />
                        percentage
                      </>
                    }
                    value="94%"
                    note={`For last ${period} months`}
                    icon={<CalendarIcon />}
                  />
                </section>
                <div className="performance-dashboard__executive-main-grid is-team-lead">
                  <ScoreMetricCard
                    title="Performance trend"
                    subtitle={`Monthly leadership PACE-20 percentage, ${periodDateRange(period)}.`}
                    values={leadSeries(TEAM_LEAD_OVERVIEW.trend)}
                    months={months}
                    max={100}
                    suffix="%"
                    kind="bar"
                    axisTicks={5}
                    wide
                    trendDetail={(index) =>
                      buildTrendDetail(
                        TEAM_LEAD_OVERVIEW,
                        TEAM_LEAD_TREND_CATEGORIES,
                        TEAM_LEAD_OCTOBER_SCORES,
                        index,
                        period,
                        leadSeries(TEAM_LEAD_OVERVIEW.trend)[index],
                      )
                    }
                  />
                  <article className="performance-dashboard__score-list card">
                    <header>
                      <h2>Oct 2026 team score breakdown</h2>
                      <p>Team average · maximum score by category</p>
                    </header>
                    {scoreBreakdownRows.map(([label, score, pct]) => (
                      <div key={label}>
                        <span>{label}</span>
                        <strong>{score}</strong>
                        <b>{pct}</b>
                      </div>
                    ))}
                    <footer>Total 15.7 / 20</footer>
                  </article>
                </div>
                <section
                  className="performance-dashboard__executive-chart-grid"
                  aria-label="Team performance metrics"
                >
                  <ScoreMetricCard
                    title="Team Employee Performance"
                    subtitle="Line · out of 8 (axis starts at 4)"
                    values={leadSeries(TEAM_LEAD_OVERVIEW.employeePerformance)}
                    months={months}
                    max={8}
                    min={4}
                    kind="line"
                    averageSuffix="/ 8"
                  />
                  <ScoreMetricCard
                    title="Team Productivity"
                    subtitle="Bar · out of 4 (axis starts at 0)"
                    values={leadSeries(TEAM_LEAD_OVERVIEW.productivity)}
                    months={months}
                    max={4}
                    kind="bar"
                    averageSuffix="/ 4"
                  />
                  <ScoreMetricCard
                    title="Team Quality"
                    subtitle="Lollipop · out of 3 (axis starts at 1.5)"
                    values={leadSeries(TEAM_LEAD_OVERVIEW.quality)}
                    months={months}
                    max={3}
                    min={1.5}
                    kind="lollipop"
                    averageSuffix="/ 3"
                  />
                  <LeadershipDonut
                    title="Team Attendance & Discipline"
                    value={1.6}
                    average={[1.4, 1.5, 1.7, 1.4, 1.5, 1.6]}
                  />
                  <ScoreMetricCard
                    title="Team Management & Development"
                    subtitle="Area · out of 3 (axis starts at 1.5)"
                    values={leadSeries(TEAM_LEAD_OVERVIEW.leadership)}
                    months={months}
                    max={3}
                    min={1.5}
                    kind="area"
                    averageSuffix="/ 3"
                  />
                  <article className="performance-dashboard__team-snapshot card">
                    <header>
                      <h2>Team snapshot</h2>
                      <p>Oct 2026</p>
                    </header>
                    <div>
                      <span>Employees scored</span>
                      <strong>5</strong>
                    </div>
                    <div>
                      <span>Below 60% (needs coaching)</span>
                      <strong>1</strong>
                    </div>
                    <div>
                      <span>Reviews pending</span>
                      <strong>2</strong>
                    </div>
                    <div>
                      <span>Open score disputes</span>
                      <strong>1</strong>
                    </div>
                  </article>
                </section>
              </div>
            );
          })()
        ) : (
          <div className="performance-dashboard__selection-empty card">
            <strong>No team leads selected</strong>
            <span>
              Open the selector and choose at least one team lead to see the
              dashboard.
            </span>
          </div>
        ))}

      {audience === "employees" &&
        (selectedResources.length === 0 ? (
          <div className="performance-dashboard__selection-empty card">
            <strong>No resources selected</strong>
            <span>
              Open the selector and choose at least one resource to see the
              dashboard.
            </span>
          </div>
        ) : employeeDashboard ? (
          <>
            <section
              className="performance-dashboard__kpis"
              aria-label="Employee performance summary"
            >
              <article className="performance-dashboard__kpi card">
                <span className="performance-dashboard__kpi-icon">
                  <BarChartSquareIcon />
                </span>
                <div>
                  <h2>OVERALL PERFORMANCE</h2>
                  <strong>
                    {employeeDashboard.months[employeeDashboard.months.length - 1]?.pacePercentage ?? 0}%
                  </strong>
                  <p>
                    PACE-20 ·{" "}
                    {employeeDashboard.breakdown
                      .reduce(
                        (total, item) =>
                          total + Number(item.score.split("/")[0].trim()),
                        0,
                      )
                      .toFixed(1)}{" "}
                    / 20 average
                  </p>
                </div>
              </article>
              <article className="performance-dashboard__kpi card">
                <span className="performance-dashboard__kpi-icon">
                  <TrendLineIcon />
                </span>
                <div>
                  <h2>PRODUCTIVITY</h2>
                  <strong>
                    {Math.round(
                      ((employeeDashboard.months[employeeDashboard.months.length - 1]?.delivery ?? 0) /
                        5) *
                        100,
                    )}
                    %
                  </strong>
                  <p>
                    Production / Delivery ·{" "}
                    {(employeeDashboard.months[employeeDashboard.months.length - 1]?.delivery ?? 0).toFixed(1)}{" "}
                    / 5 average
                  </p>
                </div>
              </article>
              <article className="performance-dashboard__kpi card">
                <span className="performance-dashboard__kpi-icon" aria-hidden="true">
                  <CalendarIcon />
                </span>
                <div>
                  <h2>ATTENDANCE</h2>
                  <strong>
                    {Math.round(
                      ((employeeDashboard.months[employeeDashboard.months.length - 1]?.punctuality ?? 0) /
                        5) *
                        100,
                    )}
                    %
                  </strong>
                  <p>
                    Attendance score ·{" "}
                    {(employeeDashboard.months[employeeDashboard.months.length - 1]?.punctuality ?? 0).toFixed(1)}{" "}
                    / 5 average
                  </p>
                </div>
              </article>
            </section>
            <section
              className="performance-dashboard__trend card"
              aria-labelledby="hr-emp-trend-title"
            >
              <SectionHeading
                icon={<BarChartSquareIcon />}
                title="Performance Trend"
                subtitle={`Monthly PACE-20 percentage, ${periodDateRange(period)}.`}
                id="hr-emp-trend-title"
              />
              <TrendChart
                months={employeeDashboard.months}
                breakdown={employeeDashboard.breakdown}
              />
              <p className="performance-dashboard__note">
                Completed reviews only. The chart updates when a new feedback is
                completed.
              </p>
            </section>
            <section
              className="performance-dashboard__breakdowns"
              aria-label={`${period} month performance breakdown`}
            >
              <BreakdownCard
                icon={<CalendarIcon />}
                title="Attendance & Punctuality"
                subtitle={`Last ${period} months · score out of 5`}
                months={employeeDashboard.months}
                values={employeeDashboard.months.map((m) => m.attendance)}
                lineValues={employeeDashboard.months.map((m) => m.punctuality)}
                averageLabel="attendance"
                mode="bars-and-line"
              />
              <BreakdownCard
                icon={<TrendLineIcon />}
                title="Production / Delivery"
                subtitle={`Last ${period} months · score out of 5`}
                months={employeeDashboard.months}
                values={employeeDashboard.months.map((m) => m.delivery)}
                averageLabel="delivery"
                mode="line"
              />
              <BreakdownCard
                icon={<BarChartSquareIcon />}
                title="Quality"
                subtitle={`Last ${period} months · score out of 5`}
                months={employeeDashboard.months}
                values={employeeDashboard.months.map((m) => m.quality)}
                averageLabel="quality"
                mode="points"
              />
            </section>
          </>
        ) : null)}
    </div>
  );
}
