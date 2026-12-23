import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type {
  FocusEvent as ReactFocusEvent,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";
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
import { EmployeeSelectionPopover } from "@/features/teamLead/components/EmployeeSelectionPopover";
import { CompareTooltip } from "@/features/teamLead/components/TeamPerformanceShared";
import {
  OwnDashboard,
  type OwnDashboardPerson,
} from "@/features/teamLead/pages/TeamLeadPerformanceDashboardPage";
import {
  teamPerformanceService,
  type TeamLeadOwnReview,
} from "@/features/teamLead/services/teamPerformanceService";
import { useAppSelector } from "@/hooks/useAppSelector";
import "@/features/performance/pages/PerformancePage.css";
import "@/features/teamLead/styles/teamLead.css";
import "@/features/teamLead/styles/teamPerformance.css";
import "./hrPerformance.css";

/** People the HR dashboards can filter on. `offset` is a deterministic demo spread. */
interface Person {
  id: string;
  name: string;
  initials: string;
  offset: number;
}

const person = (id: string, name: string, offset: number): Person => ({
  id,
  name,
  offset,
  initials: name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase(),
});

const HR_EXECUTIVES: Person[] = [
  person("ZeAI003", "Priya Nair", 0.15),
  person("ZeAI031", "Kiran Shah", -0.15),
  person("ZeAI032", "Neelam Joshi", 0.3),
  person("ZeAI033", "Sameer Khan", -0.3),
];
const TEAM_LEADS: Person[] = [
  person("ZeAI002", "Maya Chen", 0.1),
  person("ZeAI021", "Alex Martin", 0.3),
  person("ZeAI022", "Karthik S", -0.3),
  person("ZeAI023", "Divya Menon", -0.1),
];
const EMPLOYEES: Person[] = [
  person("ZeAI002", "Maya Chen", 0.1),
  person("ZeAI001", "John Doe", -0.1),
  person("ZeAI005", "Arjun Nair", 0.2),
  person("ZeAI006", "Sneha Kulkarni", -0.2),
  person("ZeAI007", "Neha Kapoor", 0.35),
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
const roundOne = (value: number) => Math.round(value * 10) / 10;
const mean = (values: number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;

const OVERVIEW_MONTHS_12 = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Jan–Dec 2026. December is 0 until its review is uploaded. Nov is demo data. */
const HR_OVERVIEW = {
  trend: [74, 76, 75, 73, 77, 81, 74, 77, 80, 88, 85, 0],
  employeePerformance: [5.8, 5.9, 5.7, 5.8, 6.1, 6.4, 6.0, 6.2, 6.4, 7.0, 6.5, 0],
  productivity: [3.0, 3.1, 3.2, 3.0, 3.1, 3.3, 2.9, 3.1, 3.0, 3.0, 3.4, 0],
  accountability: [2.2, 2.1, 2.2, 2.2, 2.3, 2.4, 2.2, 2.3, 2.4, 3.0, 2.6, 0],
  quality: [2.2, 2.1, 2.2, 2.2, 2.3, 2.4, 2.2, 2.3, 2.4, 2.5, 2.7, 0],
  leadership: [1.5, 1.4, 1.6, 1.4, 1.5, 1.6, 1.4, 1.4, 1.7, 2.0, 1.8, 0],
};

/** Month whose review is not uploaded yet: charts show it as 0. */
const PENDING_UPLOAD = { label: "Dec", year: 2026 };
const isPendingUpload = (month: { label: string; year: number }) =>
  month.label === PENDING_UPLOAD.label && month.year === PENDING_UPLOAD.year;
const PENDING_KEY = "2026-12";
/** Average that ignores months with nothing uploaded. */
const uploadedMean = (values: number[]) => mean(values.filter((value) => value > 0));

type TrendCategory = { label: string; key: string; max: number };

const HR_TREND_CATEGORIES: readonly TrendCategory[] = [
  { label: "Overall Dept Emp Performance", key: "employeePerformance", max: 8 },
  { label: "Dept Productivity & Target Achievement", key: "productivity", max: 4 },
  { label: "Team Leader Performance & Accountability", key: "accountability", max: 3 },
  { label: "Dept Quality & Operational Efficiency", key: "quality", max: 3 },
  { label: "Leadership, Planning & Emp Development", key: "leadership", max: 2 },
];

/** Latest uploaded review (November 2026), in category order. */
const HR_LATEST_SCORES = [6.5, 3.4, 2.6, 2.7, 1.8];

const FEEDBACK_COMMENT =
  "Good attendance and professional conduct. Plan leaves in advance to avoid last-minute gaps.";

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
  const year = 2026;
  // The last uploaded month is the one before the pending December slot.
  const isLatest =
    offset === source.trend.length - 2 && displayedPercent === undefined;
  const totalScore = (percent / 100) * 20;
  let scores: number[];
  if (isLatest) {
    scores = latestScores;
  } else {
    const raw = categories.map((category) => source[category.key][offset]);
    const rawTotal = raw.reduce((sum, value) => sum + value, 0);
    const factor = rawTotal ? totalScore / rawTotal : 0;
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
  renderCompare,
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
  /** Hover card listing every selected person (same card the Team Lead screens use). */
  renderCompare?: (index: number) => ReactNode;
}) {
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState({ left: 0, top: 0 });
  const [mark, setMark] = useState<DOMRect | null>(null);
  const activate = (index: number, target: Element) => {
    setActive(index);
    const rect = target.getBoundingClientRect();
    if (renderCompare) {
      setMark(rect);
      return;
    }
    if (!trendDetail) return;
    const cardWidth = 340;
    const cardHeight = 210;
    const fitsRight = rect.right + 10 + cardWidth <= window.innerWidth - 8;
    setAnchor({
      left: Math.max(8, fitsRight ? rect.right + 10 : rect.left - 10 - cardWidth),
      top: Math.max(8, Math.min(rect.top - 24, window.innerHeight - cardHeight - 8)),
    });
  };
  // Place the compare card beside the hovered mark (right, else left) and keep it
  // fully inside the viewport, so it never hangs off the chart or the screen.
  useLayoutEffect(() => {
    const card = cardRef.current;
    const wrap = wrapRef.current;
    if (!card || !wrap || !mark || active === null) return;
    const box = wrap.getBoundingClientRect();
    const { width: cardW, height: cardH } = card.getBoundingClientRect();
    const margin = 8;
    const fitsRight = mark.right + margin + cardW <= window.innerWidth - margin;
    const left = fitsRight
      ? mark.right + margin
      : Math.max(margin, mark.left - margin - cardW);
    const top = Math.max(
      margin,
      Math.min(mark.top + mark.height / 2 - cardH / 2, window.innerHeight - cardH - margin),
    );
    card.style.left = `${left - box.left}px`;
    card.style.top = `${top - box.top}px`;
    card.style.visibility = "visible";
  }, [mark, active]);
  // Points sit in the middle of equal bands so bars and markers never touch
  // the y-axis, and a longer range simply makes every band (and bar) narrower.
  const count = values.length;
  const dense = count > 6;
  const width = wide ? 520 : 400;
  const left = 34;
  const right = wide ? 510 : 390;
  const top = 18;
  const bottom = 132;
  const band = (right - left) / Math.max(count, 1);
  const barWidth = Math.min(wide ? 28 : 24, band * 0.5);
  const x = (index: number) => left + band * (index + 0.5);
  const y = (value: number) =>
    bottom - ((value - min) / (max - min)) * (bottom - top);
  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const average = uploadedMean(values);
  const uploadedCount = values.filter((value) => value > 0).length;
  const gradientId = `hr-score-area-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  // Long ranges show a year caption under the first month and under January.
  const yearCaption = (month: string, index: number) =>
    dense && (index === 0 || month === "Jan") ? "2026" : null;
  const hint = (index: number) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `${months[index]}: ${values[index]}${suffix || averageSuffix || ""}`,
    onMouseEnter: (event: ReactMouseEvent<Element>) => activate(index, event.currentTarget),
    onFocus: (event: ReactFocusEvent<Element>) => activate(index, event.currentTarget),
    onClick: (event: ReactMouseEvent<Element>) => activate(index, event.currentTarget),
  });
  const showsOwnCard = Boolean(renderCompare) || Boolean(trendDetail && kind === "bar");

  return (
    <article
      className="performance-dashboard__executive-chart card"
      onMouseLeave={() => setActive(null)}
    >
      <header>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </header>
      <div className="performance-dashboard__executive-chart-wrap" ref={wrapRef}>
        <svg
          viewBox={`0 0 ${width} 168`}
          role="group"
          aria-label={`${title}, average ${average.toFixed(1)}${averageSuffix ?? ""}`}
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
                  x={left - 8}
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
                points={`${x(0)},${bottom} ${points} ${x(count - 1)},${bottom}`}
                fill={`url(#${gradientId})`}
              />
            </>
          )}
          {kind === "bar" &&
            values.map((value, index) => (
              <rect
                key={index}
                x={x(index) - barWidth / 2}
                y={y(value)}
                width={barWidth}
                height={Math.max(0, bottom - y(value))}
                rx="4"
                className={`performance-dashboard__executive-bar${active === index ? " is-active" : ""}${index === count - 1 ? " is-latest" : ""}`}
                {...hint(index)}
              />
            ))}
          {(kind === "line" || kind === "area") && (
            <polyline points={points} className="performance-dashboard__executive-line" />
          )}
          {kind === "lollipop" &&
            values.map((value, index) => (
              <g key={index} {...hint(index)}>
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
                  className={`performance-dashboard__executive-point${index === count - 1 ? " is-latest" : ""}`}
                />
              </g>
            ))}
          {(kind === "line" || kind === "area") &&
            values.map((value, index) => (
              <g key={index} {...hint(index)}>
                <circle
                  cx={x(index)}
                  cy={y(value)}
                  r={active === index ? 6 : 4}
                  className={`performance-dashboard__executive-point${index === count - 1 ? " is-latest" : ""}`}
                />
              </g>
            ))}
          {values.map((value, index) => (
              <text
                key={`label-${index}`}
                x={x(index)}
                y={y(value) - (kind === "bar" ? 7 : 10)}
                textAnchor="middle"
                className={`performance-dashboard__executive-value${dense ? " is-dense" : ""}`}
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
              className={`performance-dashboard__executive-axis${dense ? " is-dense" : ""}`}
            >
              {month}
            </text>
          ))}
          {months.map((month, index) => {
            const caption = yearCaption(month, index);
            return caption ? (
              <text
                key={`year-${index}`}
                x={x(index)}
                y="163"
                textAnchor="middle"
                className="performance-dashboard__executive-axis is-year"
              >
                {caption}
              </text>
            ) : null;
          })}
          {active !== null && !showsOwnCard && (
            <g className="performance-dashboard__executive-tooltip">
              <rect
                x={Math.max(left + 1, Math.min(x(active) - 41, right - 80))}
                y={Math.max(0, y(values[active]) - 29)}
                width="82"
                height="21"
                rx="6"
              />
              <text
                x={Math.max(left + 42, Math.min(x(active), right - 39))}
                y={Math.max(14, y(values[active]) - 15)}
                textAnchor="middle"
              >
                {months[active]} · {values[active]}
                {suffix || averageSuffix}
              </text>
            </g>
          )}
        </svg>
        {renderCompare && active !== null && (
          <div
            className="tl-perf-compare-anchor"
            role="tooltip"
            ref={cardRef}
            style={{ left: 0, top: 0, visibility: "hidden", paddingBottom: 0 }}
          >
            {renderCompare(active)}
          </div>
        )}
        {!renderCompare && trendDetail && kind === "bar" && active !== null && (() => {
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
        {uploadedCount}-month average {average.toFixed(1)} {averageSuffix ?? suffix}
      </footer>
    </article>
  );
}

function RadarBreakdownCard() {
  const rows = [
    ["Overall Dept Emp Performance", HR_LATEST_SCORES[0], 8],
    ["Dept Productivity & Target Achievement", HR_LATEST_SCORES[1], 4],
    ["Team Leader Performance & Accountability", HR_LATEST_SCORES[2], 3],
    ["Dept Quality & Operational Efficiency", HR_LATEST_SCORES[3], 3],
    ["Leadership, Planning & Emp Development", HR_LATEST_SCORES[4], 2],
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
        <h2>Nov 2026 score breakdown</h2>
        <p>Radar · each axis shown as % of its maximum</p>
      </header>
      <div className="performance-dashboard__radar-layout">
        <svg
          viewBox="0 0 280 220"
          role="img"
          aria-label="November performance category radar chart"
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
              <dt>{label}</dt>
              <dd>
                {score} / {max}
              </dd>
            </div>
          ))}
          <div className="is-total">
            <dt>Total</dt>
            <dd>17 / 20</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

interface HrFeedback {
  /** Small caption above the name (e.g. "HR"); omitted when the name is enough. */
  role?: string;
  name: string;
  score: string;
  comments: string;
}

function HrFeedbackCard({ feedback }: { feedback: HrFeedback }) {
  return (
    <section
      className="performance-dashboard__feedback card"
      aria-labelledby="hr-latest-feedback-title"
    >
      <SectionHeading
        icon={<FeedbackIcon />}
        title="Latest Feedback"
        subtitle="Review month: November 2026."
        id="hr-latest-feedback-title"
      />
      <span className="performance-dashboard__completed">Completed</span>
      <div className="performance-dashboard__feedback-grid">
        <article>
          {feedback.role && <h3>{feedback.role}</h3>}
          <div className="performance-dashboard__feedback-name">
            <strong>{feedback.name}</strong>
            <b>{feedback.score}</b>
          </div>
          <p>{feedback.comments}</p>
        </article>
      </div>
    </section>
  );
}

function periodDateRange(period: PerformancePeriod) {
  if (period === "12") return "Jan to Dec 2026";
  if (period === "3") return "Oct to Dec 2026";
  return "Jul to Dec 2026";
}

/** One person's score: base value spread by their offset, kept inside 0..max. */
const personScore = (value: number, who: Person, max: number) =>
  value === 0 ? 0 : roundOne(clamp(value + who.offset * (max / 5), 0, max));
const firstName = (who: Person) => who.name.split(" ")[0];
const monthYear = (label: string) => `${label} 2026`;

function adjustDashboardForResources(
  data: PerformanceDashboardData,
  selected: Person[],
): PerformanceDashboardData {
  const average = (pick: (who: Person) => number) =>
    roundOne(mean(selected.map(pick)));
  return {
    ...data,
    months: data.months.map((month) => ({
      ...month,
      pacePercentage: Math.round(
        mean(
          selected.map((who) =>
            month.pacePercentage === 0
              ? 0
              : clamp(month.pacePercentage + who.offset * 10, 0, 100),
          ),
        ),
      ),
      attendance: average((who) => personScore(month.attendance, who, 5)),
      punctuality: average((who) => personScore(month.punctuality, who, 5)),
      delivery: average((who) => personScore(month.delivery, who, 5)),
      quality: average((who) => personScore(month.quality, who, 5)),
    })),
  };
}

/**
 * The HR "My Dashboard" content. The HR Manager's "HR Executive" tab reuses it
 * with `people` set: every series becomes the average of the selected
 * executives and chart hovers list each of them (no feedback card there).
 */
function HrOwnView({
  period,
  people,
  feedback,
}: {
  period: PerformancePeriod;
  people?: Person[];
  feedback?: HrFeedback;
}) {
  const count = Number(period);
  const months = OVERVIEW_MONTHS_12.slice(-count);
  const group = people && people.length > 0 ? people : null;
  const full = (values: number[], max: number) =>
    group
      ? values.map((value) => roundOne(mean(group.map((who) => personScore(value, who, max)))))
      : values;
  const series = (values: number[], max: number) => full(values, max).slice(-count);
  const compare = (
    title: string,
    subtitle: string,
    source: number[],
    max: number,
    /** Percentage series behind a score out of 20 (the Performance Trend). */
    percentSource?: number[],
  ) =>
    group
      ? (index: number) => {
          const at = source.length - count + index;
          const rowsAt = (position: number) =>
            group.map((who) => ({
              key: who.id,
              label: firstName(who),
              score: percentSource
                ? roundOne(personScore(percentSource[position], who, 100) / 5)
                : personScore(source[position], who, max),
            }));
          return (
            <CompareTooltip
              title={title}
              subtitle={subtitle}
              max={max}
              rows={rowsAt(at)}
              previousAverage={
                index > 0 && source[at] > 0 ? mean(rowsAt(at - 1).map((row) => row.score)) : null
              }
              previousLabel={index > 0 ? months[index - 1] : undefined}
              currentLabel={
                source[at] > 0 ? monthYear(months[index]) : `${monthYear(months[index])} · not uploaded`
              }
            />
          );
        }
      : undefined;
  const metric = (
    title: string,
    source: number[],
    max: number,
    kind: "line" | "bar" | "lollipop" | "area",
    ticks: number,
  ) => (
    <ScoreMetricCard
      title={title}
      subtitle={`Last ${count} months · out of ${max}`}
      values={series(source, max)}
      months={months}
      max={max}
      axisTicks={ticks}
      kind={kind}
      averageSuffix={`/ ${max}`}
      renderCompare={compare(title, "Average score", source, max)}
    />
  );

  const trend = series(HR_OVERVIEW.trend, 100);
  const latestPercent = [...trend].reverse().find((value) => value > 0) ?? 0;
  const groupAttendance = group
    ? Math.round(clamp(94 + mean(group.map((who) => who.offset)) * 5, 0, 100))
    : 94;

  return (
    <div className="performance-dashboard__executive-view">
      <section
        className="performance-dashboard__executive-kpis"
        aria-label="HR performance summary"
      >
        <ExecutiveKpi
          title={<>Overall performance<br />percentage</>}
          value={`${Math.round(latestPercent)}%`}
          note={`PACE-20 · ${roundOne((latestPercent / 100) * 20)} / 20`}
          icon={<BarChartSquareIcon />}
        />
        <ExecutiveKpi
          title={<>Department average<br />PACE-20</>}
          value="80%"
          note="From Production / Delivery · 4 / 5"
          icon={<TrendLineIcon />}
        />
        <ExecutiveKpi
          title={<>Attendance<br />percentage</>}
          value={`${groupAttendance}%`}
          note={`For last ${period} months`}
          icon={<CalendarIcon />}
        />
      </section>
      <div className="performance-dashboard__executive-main-grid">
        <ScoreMetricCard
          title="Performance Trend"
          subtitle={`Monthly manager PACE-20 percentage, ${periodDateRange(period)}.`}
          values={trend}
          months={months}
          max={100}
          suffix="%"
          kind="bar"
          axisTicks={5}
          wide
          renderCompare={
            group
              ? compare("Performance Trend", "Average PACE-20 score", HR_OVERVIEW.trend.map((value) => value / 5), 20, HR_OVERVIEW.trend)
              : undefined
          }
          trendDetail={(index) =>
            buildTrendDetail(
              HR_OVERVIEW,
              HR_TREND_CATEGORIES,
              HR_LATEST_SCORES,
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
        {metric("Department Employee Performance", HR_OVERVIEW.employeePerformance, 8, "line", 4)}
        {metric("Department Productivity", HR_OVERVIEW.productivity, 4, "bar", 2)}
        {metric("Team Leader Accountability", HR_OVERVIEW.accountability, 3, "lollipop", 3)}
        {metric("Leadership, Planning & Development", HR_OVERVIEW.leadership, 2, "area", 2)}
        {metric("Quality & Operational Efficiency", HR_OVERVIEW.quality, 3, "area", 3)}
        {feedback && <HrFeedbackCard feedback={feedback} />}
      </section>
    </div>
  );
}

function SelectionEmpty({ noun }: { noun: string }) {
  return (
    <div className="performance-dashboard__selection-empty card">
      <strong>No {noun}s selected</strong>
      <span>Open the selector and choose at least one {noun} to see the dashboard.</span>
    </div>
  );
}

type Audience = "my" | "hr-manager" | "hr-executives" | "team-leads" | "employees";

export function HrPerformanceDashboardPage() {
  const user = useAppSelector((state) => state.auth.session.user);
  const backRoute = getDashboardRouteForRole(user.demoRole);
  const isAdmin = user.demoRole === "super-admin";
  const isManager = user.demoRole === "hr-manager";
  // The HR Executive is reviewed by the HR Manager; the HR Manager by Alex Martin.
  const ownFeedback: HrFeedback =
    isManager || isAdmin
      ? { name: "Alex Martin", score: "2.5/3", comments: FEEDBACK_COMMENT }
      : { role: "HR", name: "Gray Williams", score: "2.5/3", comments: FEEDBACK_COMMENT };
  const tabs: ReadonlyArray<readonly [Audience, string]> = isAdmin
    ? [
        ["hr-manager", "HR Manager Dashboard"],
        ["hr-executives", "HR Executive Dashboard"],
        ["team-leads", "TL Dashboard"],
        ["employees", "Employee Dashboard"],
      ]
    : isManager
      ? [
          ["my", "My Dashboard"],
          ["hr-executives", "HR Executive Dashboard"],
          ["team-leads", "TL Dashboard"],
          ["employees", "Employee Dashboard"],
        ]
      : [
          ["my", "My Dashboard"],
          ["team-leads", "TL Dashboard"],
          ["employees", "Employee Dashboard"],
        ];
  const [period, setPeriod] = useState<PerformancePeriod>("6");
  const [audience, setAudience] = useState<Audience>(
    isAdmin ? "hr-manager" : "my",
  );

  useEffect(() => {
    setAudience(isAdmin ? "hr-manager" : "my");
  }, [isAdmin]);
  const [execIds, setExecIds] = useState(HR_EXECUTIVES.map((who) => who.id));
  const [leadIds, setLeadIds] = useState(["ZeAI002", "ZeAI023"]);
  const [employeeIds, setEmployeeIds] = useState(
    EMPLOYEES.slice(0, 4).map((who) => who.id),
  );
  const [dashboard, setDashboard] = useState<PerformanceDashboardData | null>(null);
  const [leadReviews, setLeadReviews] = useState<TeamLeadOwnReview[] | null>(null);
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

  useEffect(() => {
    let active = true;
    teamPerformanceService
      .getOwnReviews()
      .then((reviews) => active && setLeadReviews(reviews))
      .catch(() => active && setLeadReviews([]));
    return () => {
      active = false;
    };
  }, []);

  const pick = (all: Person[], ids: string[]) =>
    all.filter((who) => ids.includes(who.id));
  const selectedExecs = pick(HR_EXECUTIVES, execIds);
  const selectedLeads = pick(TEAM_LEADS, leadIds);
  const selectedEmployees = pick(EMPLOYEES, employeeIds);
  const isLoading = !error && dashboard?.period !== period;
  const uploaded = dashboard
    ? {
        ...dashboard,
        months: dashboard.months.map((month) =>
          isPendingUpload(month)
            ? {
                ...month,
                pacePercentage: 0,
                attendance: 0,
                punctuality: 0,
                delivery: 0,
                quality: 0,
                teamLead: 0,
                hr: 0,
              }
            : month,
        ),
      }
    : null;
  const employeeDashboard =
    uploaded && uploaded.period === period && selectedEmployees.length > 0
      ? adjustDashboardForResources(uploaded, selectedEmployees)
      : null;
  const employeeCompare =
    (key: "attendance" | "delivery" | "quality", title: string, subtitle: string) =>
    (month: { label: string; year: number }, index: number) => {
      const base = uploaded?.months ?? [];
      const rowsAt = (position: number) =>
        selectedEmployees.map((who) => ({
          key: who.id,
          label: firstName(who),
          score: personScore(base[position]?.[key] ?? 0, who, 5),
        }));
      return (
        <CompareTooltip
          title={title}
          subtitle={subtitle}
          max={5}
          rows={rowsAt(index)}
          previousAverage={
            index > 0 && !isPendingUpload(month)
              ? mean(rowsAt(index - 1).map((row) => row.score))
              : null
          }
          previousLabel={index > 0 ? base[index - 1]?.label : undefined}
          currentLabel={`${month.label} ${month.year}${isPendingUpload(month) ? " · not uploaded" : ""}`}
        />
      );
    };

  const employeeTrendCompare = (
    month: { label: string; year: number },
    index: number,
  ) => {
    const base = uploaded?.months ?? [];
    const rowsAt = (position: number) =>
      selectedEmployees.map((who) => {
        const percentage = base[position]?.pacePercentage ?? 0;
        return {
          key: who.id,
          label: firstName(who),
          score:
            percentage === 0
              ? 0
              : roundOne(clamp(percentage + who.offset * 10, 0, 100) / 5),
        };
      });
    return (
      <CompareTooltip
        title="Performance Trend"
        subtitle="Average PACE-20 score"
        max={20}
        rows={rowsAt(index)}
        previousAverage={
          index > 0 && !isPendingUpload(month)
            ? mean(rowsAt(index - 1).map((row) => row.score))
            : null
        }
        previousLabel={index > 0 ? base[index - 1]?.label : undefined}
        currentLabel={`${month.label} ${month.year}${isPendingUpload(month) ? " · not uploaded" : ""}`}
      />
    );
  };

  return (
    <div className="performance-page performance-dashboard tl-perf hr-perf">
      <header className="performance-dashboard__heading">
        <PageBackButton to={backRoute} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Performance Dashboard</h1>
          <p>
            {isAdmin
              ? "Monitor PACE-20 performance across HR Manager, HR Executives, Team Leads, and Employees."
              : isManager
                ? "Track your monthly PACE-20 score and feedback from Alex Martin."
                : "Track your monthly PACE-20 score and feedback from your HR."}
          </p>
        </div>
      </header>

      <div className="tl-perf-toolbar">
        <div className="tl-perf-tabs" role="tablist" aria-label="Performance dashboard view">
          {tabs.map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={audience === value}
              onClick={() => setAudience(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="hr-perf__controls">
        {audience === "hr-executives" && (
          <EmployeeSelectionPopover
            members={HR_EXECUTIVES}
            selectedIds={execIds}
            onApply={setExecIds}
            noun="HR executive"
          />
        )}
        {audience === "team-leads" && (
          <EmployeeSelectionPopover
            members={TEAM_LEADS}
            selectedIds={leadIds}
            onApply={setLeadIds}
            noun="team lead"
          />
        )}
        {audience === "employees" && (
          <EmployeeSelectionPopover
            members={EMPLOYEES}
            selectedIds={employeeIds}
            onApply={setEmployeeIds}
            noun="employee"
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

      {(audience === "my" || audience === "hr-manager") && (
        <HrOwnView period={period} feedback={ownFeedback} />
      )}

      {audience === "hr-executives" &&
        (selectedExecs.length > 0 ? (
          <HrOwnView period={period} people={selectedExecs} />
        ) : (
          <SelectionEmpty noun="HR executive" />
        ))}

      {audience === "team-leads" &&
        (selectedLeads.length === 0 ? (
          <SelectionEmpty noun="team lead" />
        ) : leadReviews === null ? (
          <p className="performance-dashboard__status" role="status">
            Loading performance dashboard…
          </p>
        ) : (
          <OwnDashboard
            period={Number(period) as 3 | 6 | 12}
            own={leadReviews.map((review) =>
              review.month === PENDING_KEY
                ? { ...review, scores: [0, 0, 0, 0, 0] as TeamLeadOwnReview["scores"] }
                : review,
            )}
            people={selectedLeads.map(
              ({ id, name, offset }): OwnDashboardPerson => ({ id, name, offset }),
            )}
          />
        ))}

      {audience === "employees" && (
        <>
          {isLoading && selectedEmployees.length > 0 && (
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
          {selectedEmployees.length === 0 ? (
            <SelectionEmpty noun="employee" />
          ) : employeeDashboard ? (
            <EmployeeView
              period={period}
              data={employeeDashboard}
              compare={employeeCompare}
              trendCompare={employeeTrendCompare}
            />
          ) : null}
        </>
      )}
    </div>
  );
}


/** Employee Dashboard content: same charts as before, TL-style hover per selected employee. */
function EmployeeView({
  period,
  data,
  compare,
  trendCompare,
}: {
  trendCompare: (month: { label: string; year: number }, index: number) => ReactNode;
  period: PerformancePeriod;
  data: PerformanceDashboardData;
  compare: (
    key: "attendance" | "delivery" | "quality",
    title: string,
    subtitle: string,
  ) => (month: { label: string; year: number }, index: number) => ReactNode;
}) {
  const latest = [...data.months].reverse().find((month) => month.pacePercentage > 0);
  const delivery = latest?.delivery ?? 0;
  const punctuality = latest?.punctuality ?? 0;
  return (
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
            <strong>{latest?.pacePercentage ?? 0}%</strong>
            <p>
              PACE-20 ·{" "}
              {data.breakdown
                .reduce(
                  (total, item) => total + Number(item.score.split("/")[0].trim()),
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
            <strong>{Math.round((delivery / 5) * 100)}%</strong>
            <p>Production / Delivery · {delivery.toFixed(1)} / 5 average</p>
          </div>
        </article>
        <article className="performance-dashboard__kpi card">
          <span className="performance-dashboard__kpi-icon" aria-hidden="true">
            <CalendarIcon />
          </span>
          <div>
            <h2>ATTENDANCE</h2>
            <strong>{Math.round((punctuality / 5) * 100)}%</strong>
            <p>Attendance score · {punctuality.toFixed(1)} / 5 average</p>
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
          months={data.months}
          breakdown={data.breakdown}
          renderTooltip={trendCompare}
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
        <div className="tl-perf-card">
          <BreakdownCard
            icon={<CalendarIcon />}
            title="Attendance & Punctuality"
            subtitle={`Last ${period} months · score out of 5`}
            months={data.months}
            values={data.months.map((m) => m.attendance)}
            lineValues={data.months.map((m) => m.punctuality)}
            averageLabel="attendance"
            mode="bars-and-line"
            renderTooltip={compare("attendance", "Attendance & Punctuality", "Average attendance score")}
          />
        </div>
        <div className="tl-perf-card">
          <BreakdownCard
            icon={<TrendLineIcon />}
            title="Production / Delivery"
            subtitle={`Last ${period} months · score out of 5`}
            months={data.months}
            values={data.months.map((m) => m.delivery)}
            averageLabel="delivery"
            mode="line"
            renderTooltip={compare("delivery", "Production / Delivery", "Average delivery score")}
          />
        </div>
        <div className="tl-perf-card">
          <BreakdownCard
            icon={<BarChartSquareIcon />}
            title="Quality"
            subtitle={`Last ${period} months · score out of 5`}
            months={data.months}
            values={data.months.map((m) => m.quality)}
            averageLabel="quality"
            mode="points"
            renderTooltip={compare("quality", "Quality", "Average quality score")}
          />
        </div>
      </section>
    </>
  );
}
