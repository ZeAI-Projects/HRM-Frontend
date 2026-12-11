import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { ArrowLeftIcon, BarChartSquareIcon, TrendLineIcon } from "@/assets/icons";
import { performanceDashboardService } from "@/features/performance/services/performanceDashboardService";
import type {
  PerformanceDashboardData,
  PerformanceMonth,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";
import "./PerformancePage.css";

export type PerformanceView = "dashboard" | "performance" | "appraisals";

interface PerformancePageProps {
  view: PerformanceView;
}

function getPaginationItems(page: number, pageCount: number): Array<number | "ellipsis"> {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, "ellipsis", pageCount - 1, pageCount];
  if (page >= pageCount - 2) return [1, 2, "ellipsis", pageCount - 2, pageCount - 1, pageCount];
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", pageCount];
}

const FEEDBACK_ROWS = [
  { month: "November 2026", attendance: "94.6 %", score: 18, percentage: "94.6 %", tl: "Completed", hr: "Pending" },
  { month: "October 2026", attendance: "74.6 %", score: 16, percentage: "74.6 %", tl: "Completed", hr: "Completed" },
  { month: "September 2026", attendance: "92.1 %", score: 17, percentage: "92.1 %", tl: "Pending", hr: "Not sent" },
  { month: "August 2026", attendance: "84.6 %", score: 18, percentage: "84.6 %", tl: "Completed", hr: "Completed" },
  { month: "July 2026", attendance: "98.6 %", score: 19, percentage: "98.6 %", tl: "Pending", hr: "Not sent" },
  { month: "June 2026", attendance: "80.6 %", score: 18, percentage: "80.6 %", tl: "Completed", hr: "Pending" },
  { month: "May 2026", attendance: "98.6 %", score: 19, percentage: "98.6 %", tl: "Pending", hr: "Not sent" },
  { month: "April 2026", attendance: "94.6 %", score: 17, percentage: "94.6 %", tl: "Completed", hr: "Completed" },
  { month: "March 2026", attendance: "94.6 %", score: 19, percentage: "94.6 %", tl: "Completed", hr: "Completed" },
  { month: "February 2026", attendance: "94.6 %", score: 16, percentage: "94.6 %", tl: "Pending", hr: "Not sent" },
] as const;

const APPRAISALS = [
  { type: "Salary Revision", appraisal: "10%", by: "Alex Martin", created: "27 Jul 2026" },
  { type: "Promotion", appraisal: "Senior Manager", by: "Alex Martin", created: "12 May 2026" },
  { type: "Salary Revision", appraisal: "5%", by: "Alex Martin", created: "10 March 2026" },
  { type: "Salary Revision", appraisal: "2%", by: "Alex Martin", created: "05 Jan 2026" },
  { type: "Salary Revision", appraisal: "3%", by: "Alex Martin", created: "15 Dec 2026" },
  { type: "Promotion", appraisal: "Manager", by: "Alex Martin", created: "13 Dec 2026" },
  { type: "Salary Revision", appraisal: "4%", by: "Alex Martin", created: "12 Dec 2026" },
  { type: "Salary Revision", appraisal: "6%", by: "Alex Martin", created: "08 Nov 2026" },
  { type: "Salary Revision", appraisal: "7%", by: "Alex Martin", created: "22 Oct 2026" },
  { type: "Promotion", appraisal: "Senior Associate", by: "Alex Martin", created: "19 Sep 2026" },
] as const;

const ALL_FEEDBACK_ROWS: Array<{
  month: string;
  attendance: string;
  score: number;
  percentage: string;
  tl: "Completed" | "Pending";
  hr: "Completed" | "Pending" | "Not sent";
}> = [...FEEDBACK_ROWS];

for (let index = 11; index <= 90; index += 1) {
  ALL_FEEDBACK_ROWS.push({
    month: `Review ${index} 2026`,
    attendance: index % 3 === 0 ? "94.6 %" : index % 2 === 0 ? "92.1 %" : "98.6 %",
    score: index % 4 === 0 ? 16 : index % 3 === 0 ? 17 : 18,
    percentage: index % 3 === 0 ? "94.6 %" : index % 2 === 0 ? "92.1 %" : "98.6 %",
    tl: index % 3 === 0 ? "Pending" : "Completed",
    hr: index % 4 === 0 ? "Not sent" : index % 3 === 0 ? "Pending" : "Completed",
  });
}

const ALL_APPRAISALS: Array<{ type: "Salary Revision" | "Promotion"; appraisal: string; by: string; created: string }> =
  [...APPRAISALS];
for (let index = 11; index <= 90; index += 1) {
  ALL_APPRAISALS.push({
    type: index % 4 === 0 ? "Promotion" : "Salary Revision",
    appraisal: index % 4 === 0 ? "Manager" : `${(index % 8) + 2}%`,
    by: "Alex Martin",
    created: `0${(index % 9) + 1} Oct 2026`,
  });
}

function PaginationControls({ page, pageCount, onPageChange }: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="performance-pagination__controls">
      <button type="button" className="btn-secondary pagination-edge" disabled={page === 1} onClick={() => onPageChange(1)} aria-label="First page">«</button>
      <button type="button" className="btn-secondary pagination-edge" disabled={page === 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page">‹</button>
      {getPaginationItems(page, pageCount).map((item, index) =>
        item === "ellipsis" ? (
          <span className="performance-pagination__ellipsis" key={`ellipsis-${index}`}>…</span>
        ) : (
          <button type="button" className={`btn-secondary pagination-number ${item === page ? "is-active" : ""}`} key={item} onClick={() => onPageChange(item)} aria-current={item === page ? "page" : undefined}>{item}</button>
        ),
      )}
      <button type="button" className="btn-secondary pagination-edge" disabled={page === pageCount} onClick={() => onPageChange(page + 1)} aria-label="Next page">›</button>
      <button type="button" className="btn-secondary pagination-edge" disabled={page === pageCount} onClick={() => onPageChange(pageCount)} aria-label="Last page">»</button>
    </div>
  );
}

export function PerformancePage({ view }: PerformancePageProps) {
  if (view === "dashboard") return <PerformanceDashboard />;
  if (view === "performance") return <FeedbackGrid />;
  return <AppraisalsGrid />;
}

function PerformanceDashboard() {
  const [period, setPeriod] = useState<PerformancePeriod>("6");
  const [dashboard, setDashboard] = useState<PerformanceDashboardData | null>(null);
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

  const isLoading = !error && dashboard?.period !== period;
  return (
    <div className="performance-page performance-dashboard">
      <header className="performance-dashboard__heading">
        <span className="performance-dashboard__heading-icon" aria-hidden="true">
          <BarChartSquareIcon />
        </span>
        <div>
          <h1>Performance Dashboard</h1>
          <p>Track your monthly PACE-20 score and feedback from your Team Lead and HR.</p>
        </div>
        <div className="performance-dashboard__periods" role="group" aria-label="Reporting period">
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
      </header>

      {isLoading && <p className="performance-dashboard__status" role="status">Loading performance dashboard…</p>}
      {error && (
        <div className="performance-dashboard__error" role="alert">
          <p>Unable to load the performance dashboard: {error}</p>
          <button type="button" className="btn-secondary" onClick={() => setReloadCount((count) => count + 1)}>
            Try again
          </button>
        </div>
      )}
      {dashboard?.period === period && (
        <PerformanceDashboardContent data={dashboard} />
      )}
    </div>
  );
}

function PerformanceDashboardContent({ data }: { data: PerformanceDashboardData }) {
  const [activeMonth, setActiveMonth] = useState<string | null>(null);
  const months = data.months;
  const selectedMonth =
    months.find((month) => `${month.year}-${month.label}` === activeMonth) ??
    months[months.length - 1];
  const firstMonth = months[0];
  const lastMonth = months[months.length - 1];
  const dateRange =
    firstMonth.year === lastMonth.year
      ? `${firstMonth.label} to ${lastMonth.label} ${lastMonth.year}`
      : `${firstMonth.label} ${firstMonth.year} to ${lastMonth.label} ${lastMonth.year}`;

  return (
    <>
      <section className="performance-dashboard__kpis" aria-label="Performance score summary">
        <article className="performance-dashboard__kpi card">
          <span className="performance-dashboard__kpi-icon"><BarChartSquareIcon /></span>
          <div><h2>OVERALL PERFORMANCE PERCENTAGE</h2><strong>88%</strong><p>PACE-20 · 17.5 / 20</p></div>
        </article>
        <article className="performance-dashboard__kpi card">
          <span className="performance-dashboard__kpi-icon"><TrendLineIcon /></span>
          <div><h2>PRODUCTIVITY PERCENTAGE</h2><strong>80%</strong><p>From Production / Delivery · 4 / 5</p></div>
        </article>
        <article className="performance-dashboard__kpi card">
          <span className="performance-dashboard__kpi-icon" aria-hidden="true"><CalendarIcon /></span>
          <div><h2>ATTENDANCE PERCENTAGE</h2><strong>94%</strong><p>For last 6 months</p></div>
        </article>
      </section>

      <section className="performance-dashboard__trend card" aria-labelledby="performance-trend-title">
        <SectionHeading
          icon={<BarChartSquareIcon />}
          title="Performance Trend"
          subtitle={`Monthly PACE-20 percentage, ${dateRange}.`}
          id="performance-trend-title"
        />
        <TrendChart
          months={months}
          selectedMonth={selectedMonth}
          breakdown={data.breakdown}
          onSelectMonth={(month) => setActiveMonth(`${month.year}-${month.label}`)}
        />
        <p className="performance-dashboard__note">Completed reviews only. The chart updates when a new feedback is completed.</p>
      </section>

      <section className="performance-dashboard__breakdowns" aria-label={`${data.period} month performance breakdown`}>
        <BreakdownCard
          icon={<CalendarIcon />}
          title="Attendance & Punctuality"
          subtitle={`Last ${data.period} months · score out of 5`}
          months={months}
          values={months.map((month) => month.attendance)}
          lineValues={months.map((month) => month.punctuality)}
          averageLabel="attendance"
          mode="bars-and-line"
        />
        <BreakdownCard
          icon={<TrendLineIcon />}
          title="Production / Delivery"
          subtitle={`Last ${data.period} months · score out of 5`}
          months={months}
          values={months.map((month) => month.delivery)}
          averageLabel="delivery"
          mode="line"
        />
        <BreakdownCard
          icon={<BarChartSquareIcon />}
          title="Quality"
          subtitle={`Last ${data.period} months · score out of 5`}
          months={months}
          values={months.map((month) => month.quality)}
          averageLabel="quality"
          mode="points"
        />
      </section>

      <section className="performance-dashboard__feedback card" aria-labelledby="latest-feedback-title">
        <SectionHeading
          icon={<FeedbackIcon />}
          title="Latest Feedback"
          subtitle="Review month: October 2026."
          id="latest-feedback-title"
        />
        <span className="performance-dashboard__completed">Completed</span>
        <div className="performance-dashboard__feedback-grid">
          {data.latestFeedback.map((feedback) => (
            <article key={feedback.role}>
              <h3>{feedback.role}</h3>
              <div className="performance-dashboard__feedback-name">
                <strong>{feedback.name}</strong>
                <b>{feedback.score}</b>
              </div>
              <p>{feedback.comments}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function SectionHeading({
  icon,
  title,
  subtitle,
  id,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  id?: string;
}) {
  return (
    <div className="performance-dashboard__section-heading">
      <span className="performance-dashboard__section-icon" aria-hidden="true">{icon}</span>
      <div><h2 id={id}>{title}</h2><p>{subtitle}</p></div>
    </div>
  );
}

function TrendChart({
  months,
  selectedMonth,
  breakdown,
  onSelectMonth,
}: {
  months: PerformanceMonth[];
  selectedMonth: PerformanceMonth;
  breakdown: PerformanceDashboardData["breakdown"];
  onSelectMonth: (month: PerformanceMonth) => void;
}) {
  const isReferenceMonth = selectedMonth.label === "Oct" && selectedMonth.year === 2026;
  const selectedBreakdown = isReferenceMonth
    ? breakdown
    : [
        {
          label: "Attendance & Punctuality",
          score: `${selectedMonth.attendance} / 5`,
          percentage: `${((selectedMonth.attendance / 5) * 25).toFixed(1)}%`,
        },
        {
          label: "Production / Delivery",
          score: `${selectedMonth.delivery} / 5`,
          percentage: `${((selectedMonth.delivery / 5) * 25).toFixed(1)}%`,
        },
        {
          label: "Quality",
          score: `${selectedMonth.quality} / 5`,
          percentage: `${((selectedMonth.quality / 5) * 25).toFixed(1)}%`,
        },
        { label: "Team Lead Review", score: "2 / 2", percentage: "10%" },
        { label: "HR Review", score: "2.5 / 3", percentage: "12.5%" },
      ];
  const paceScore = isReferenceMonth
    ? "17.5 / 20"
    : `${((selectedMonth.pacePercentage / 100) * 20).toFixed(1)} / 20`;

  return (
    <div className="performance-dashboard__trend-chart-scroll">
      <div className={`performance-dashboard__trend-chart ${months.length > 6 ? "is-long-range" : ""}`}>
        <div className="performance-dashboard__trend-axis" aria-hidden="true">
          {[100, 80, 60, 40, 20, 0].map((tick) => <span key={tick}>{tick}%</span>)}
        </div>
        <div className="performance-dashboard__trend-plot" role="group" aria-label="Monthly PACE-20 percentages">
          {months.map((month) => (
            <button
              type="button"
              className="performance-dashboard__trend-column"
              key={`${month.label}-${month.year}`}
              aria-label={`${month.label} ${month.year}: ${month.pacePercentage}%`}
              aria-pressed={month === selectedMonth}
              onMouseEnter={() => onSelectMonth(month)}
              onFocus={() => onSelectMonth(month)}
              onClick={() => onSelectMonth(month)}
            >
              <strong style={{ bottom: `calc(${month.pacePercentage}% + 6px)` }}>{month.pacePercentage}%</strong>
              <span className="performance-dashboard__trend-bar" style={{ height: `${month.pacePercentage}%` }} />
              <span className="performance-dashboard__trend-month">{month.label}</span>
            </button>
          ))}
          <div className="performance-dashboard__tooltip" role="status" aria-label={`${selectedMonth.label} PACE-20 score details`}>
            <strong>PACE-20 · {paceScore}</strong>
            {selectedBreakdown.map((item) => (
              <div key={item.label}>
                <span>{item.label}</span>
                <b>{item.score} · {item.percentage}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BreakdownCard({
  icon,
  title,
  subtitle,
  months,
  values,
  lineValues,
  averageLabel,
  mode,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  months: PerformanceMonth[];
  values: number[];
  lineValues?: number[];
  averageLabel: string;
  mode: "bars-and-line" | "line" | "points";
}) {
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const chartWidth = 400;
  const chartTop = 16;
  const chartBottom = 134;
  const chartLeft = 34;
  const chartRight = 394;
  const xForIndex = (index: number) =>
    chartLeft + (months.length === 1 ? 0 : (index / (months.length - 1)) * (chartRight - chartLeft));
  const yForValue = (value: number) =>
    chartBottom - (value / 5) * (chartBottom - chartTop);
  const lineValuesForPath = mode === "line" ? values : lineValues ?? values;
  const chartPoints = (series: number[]) =>
    series.map((value, index) => ({ x: xForIndex(index), y: yForValue(value) }));
  const linePath = smoothLinePath(chartPoints(lineValuesForPath));
  const areaPath = `${linePath} L ${chartRight} ${chartBottom} L ${chartLeft} ${chartBottom} Z`;

  return (
    <article className="performance-dashboard__breakdown card">
      <SectionHeading icon={icon} title={title} subtitle={subtitle} />
      <div className="performance-dashboard__mini-chart-wrap">
        <svg
          className="performance-dashboard__mini-chart"
          viewBox={`0 0 ${chartWidth} 176`}
          role="img"
          aria-label={`${title} monthly scores: ${months.map((month, index) => `${month.label} ${values[index]}`).join(", ")}${lineValues ? `; Punctuality scores: ${months.map((month, index) => `${month.label} ${lineValues[index]}`).join(", ")}` : ""}`}
        >
          {mode === "line" && (
            <>
              <defs>
                <linearGradient
                  id="performance-delivery-area-gradient"
                  x1="0"
                  y1={chartTop}
                  x2="0"
                  y2={chartBottom}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#9b7aea" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#9b7aea" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={areaPath}
                fill="url(#performance-delivery-area-gradient)"
                className="performance-dashboard__mini-area"
              />
            </>
          )}
          {[0, 1, 2, 3, 4, 5].map((tick) => {
            const y = yForValue(tick);
            return (
              <g key={tick}>
                <line x1={chartLeft} x2={chartRight} y1={y} y2={y} className="performance-dashboard__mini-grid" />
                <text x="22" y={y + 3} textAnchor="end" className="performance-dashboard__mini-axis-label">{tick}</text>
              </g>
            );
          })}
          {mode === "bars-and-line" && values.map((value, index) => {
            const x = xForIndex(index);
            const y = yForValue(value);
            return (
              <g key={`${months[index].label}-bar`}>
                <rect x={x - 11} y={y} width="22" height={chartBottom - y} rx="4" className="performance-dashboard__mini-bar" />
                <text x={x - 8} y={y - 5} textAnchor="end" className="performance-dashboard__mini-value">{value}</text>
              </g>
            );
          })}
          {(mode === "line" || mode === "bars-and-line") && (
            <path
              d={linePath}
              className={mode === "line" ? "performance-dashboard__mini-line" : "performance-dashboard__mini-line is-secondary"}
            />
          )}
          {mode !== "points" && (mode === "line" ? values : lineValues ?? []).map((value, index) => (
            <circle
              key={`${months[index].label}-point`}
              cx={xForIndex(index)}
              cy={yForValue(value)}
              r="4"
              className="performance-dashboard__mini-point"
            />
          ))}
          {mode === "bars-and-line" && (lineValues ?? []).map((value, index) => (
            <text
              key={`${months[index].label}-punctuality`}
              x={xForIndex(index) + 8}
              y={Math.max(chartTop + 9, yForValue(value) - 8)}
              textAnchor="start"
              className="performance-dashboard__mini-value"
            >
              {value}
            </text>
          ))}
          {mode === "line" && values.map((value, index) => (
            <text
              key={`${months[index].label}-value`}
              x={xForIndex(index)}
              y={yForValue(value) - 9}
              textAnchor="middle"
              className="performance-dashboard__mini-value"
            >
              {value}
            </text>
          ))}
          {mode === "points" && values.map((value, index) => (
            <g key={`${months[index].label}-quality`}>
              <line
                x1={xForIndex(index)}
                x2={xForIndex(index)}
                y1={yForValue(value)}
                y2={chartBottom}
                className="performance-dashboard__mini-stem"
              />
              <circle cx={xForIndex(index)} cy={yForValue(value)} r="5" className="performance-dashboard__mini-point" />
              <text x={xForIndex(index)} y={yForValue(value) - 9} textAnchor="middle" className="performance-dashboard__mini-value">{value}</text>
            </g>
          ))}
          {months.map((month, index) => (
            <text
              key={`${month.label}-${month.year}-axis`}
              x={xForIndex(index)}
              y="158"
              textAnchor="middle"
              className={`performance-dashboard__mini-month ${months.length > 6 ? "is-long-range" : ""}`}
            >
              {months.length > 6 && index < 2 ? `${month.label} '${String(month.year).slice(-2)}` : month.label}
            </text>
          ))}
        </svg>
      </div>
      {mode === "bars-and-line" && (
        <div className="performance-dashboard__chart-legend">
          <span><i />Attendance</span><span className="is-line"><i />Punctuality</span>
        </div>
      )}
      <div className="performance-dashboard__average">
        {dataRangeLabel(months.length)} average {average.toFixed(1)} / 5
      </div>
      <span className="visually-hidden">Average is calculated from {averageLabel} scores.</span>
    </article>
  );
}

function smoothLinePath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";

  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;

    const previous = points[index - 1];
    const beforePrevious = points[index - 2] ?? previous;
    const next = points[index + 1] ?? point;
    const firstControl = {
      x: previous.x + (point.x - beforePrevious.x) / 6,
      y: previous.y + (point.y - beforePrevious.y) / 6,
    };
    const secondControl = {
      x: point.x - (next.x - previous.x) / 6,
      y: point.y - (next.y - previous.y) / 6,
    };

    return `${path} C ${firstControl.x} ${firstControl.y}, ${secondControl.x} ${secondControl.y}, ${point.x} ${point.y}`;
  }, "");
}

function dataRangeLabel(monthCount: number): string {
  return `${monthCount}-month`;
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="16" height="14" rx="2" />
      <path d="M8 4v4M16 4v4M4 10h16M8 13h2M8 16h2" />
    </svg>
  );
}

function FeedbackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

function FeedbackGrid() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [tlFilter, setTlFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<(typeof ALL_FEEDBACK_ROWS)[number] | null>(null);
  const filtered = useMemo(
    () =>
      ALL_FEEDBACK_ROWS.filter(
        (row) =>
          row.month.toLowerCase().includes(search.toLowerCase()) &&
          (tlFilter === "all" || row.tl === tlFilter),
      ),
    [search, tlFilter],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const rows = filtered.slice((page - 1) * 10, page * 10);

  return (
    <div className="performance-page">
      <header className="performance-heading">
        <button type="button" className="performance-back" aria-label="Back to Dashboard" onClick={() => navigate("/dashboard")}><ArrowLeftIcon /></button>
        <div>
          <h1>Performance Management</h1>
          <p>Employee Performance Reviews &amp; Monthly Feedback</p>
        </div>
      </header>

      <section className="performance-grid-card card">
        <div className="performance-grid-card__head">
          <div>
            <h2>My Feedback</h2>
            <p>10 reviews per page · My Historical Monthly Feedback Reviews</p>
          </div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <span aria-hidden="true">⌕</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by Month" />
            </label>
            <button type="button" className="btn-secondary" onClick={() => setFilterOpen(true)}>Filter</button>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table">
            <thead><tr><th>Month</th><th>Attendance</th><th>PACE-20 Score</th><th>PACE-20 Percentage</th><th>TL Feedback</th><th>HR Feedback</th><th>Action</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month} onClick={() => setSelected(row)}>
                  <td>{row.month}</td><td>{row.attendance}</td><td>{row.score}</td><td>{row.percentage}</td>
                  <td><span className={`feedback-status feedback-status--${row.tl.toLowerCase()}`}>{row.tl}</span></td>
                  <td><span className={`feedback-status feedback-status--${row.hr === "Not sent" ? "pending" : row.hr.toLowerCase()}`}>{row.hr}</span></td>
                  <td><button type="button" className="btn-secondary" onClick={(event) => { event.stopPropagation(); setSelected(row); }}>View Details</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="performance-pagination">
          <span>Showing {filtered.length ? (page - 1) * 10 + 1 : 0}-{Math.min(page * 10, filtered.length)} of {filtered.length} feedbacks</span>
          <PaginationControls page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      </section>

      {filterOpen && (
        <aside className="performance-filter-drawer" role="dialog" aria-label="Filter feedback">
          <div className="performance-filter-drawer__head"><h3>Filter</h3><button type="button" onClick={() => setFilterOpen(false)} aria-label="Close filter">×</button></div>
          <label><span>Start Date</span><input type="date" value={startDateFilter} onChange={(event) => setStartDateFilter(event.target.value)} /></label>
          <label><span>TL Feedback</span><select value={tlFilter} onChange={(event) => { setTlFilter(event.target.value); setPage(1); }}><option value="all">Select</option><option value="Completed">Completed</option><option value="Pending">Pending</option></select></label>
          <div className="performance-filter-drawer__actions">
            <button type="button" className="btn-secondary" onClick={() => { setTlFilter("all"); setStartDateFilter(""); setPage(1); }}>Clear</button>
            <button type="button" className="btn-primary" onClick={() => setFilterOpen(false)}>Apply Filter</button>
          </div>
        </aside>
      )}

      {selected && <FeedbackModal row={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function FeedbackModal({ row, onClose }: {
  row: { month: string; attendance: string; score: number; percentage: string; tl: "Completed" | "Pending" };
  onClose: () => void;
}) {
  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="performance-feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <header><div><h2 id="feedback-modal-title">Employee Feedback Details</h2><p>View employee performance and feedback.</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label><span>Employee Name</span><strong>John Doe</strong></label>
            <label><span>Employee ID</span><strong>ZeAI001</strong></label>
            <label><span>Month</span><strong>{row.month}</strong></label>
            <label><span>Present Days</span><strong>29/30</strong></label>
            <label><span>Attendance &amp; Punctuality</span><strong>5/5</strong></label>
            <label><span>Production / Delivery</span><strong>4/5</strong></label>
            <label><span>Quality</span><strong>4/5</strong></label>
            <label><span>Team Lead Review</span><strong>2/2</strong></label>
            <label><span>HR Review (maximum 3)</span><strong>2</strong></label>
            <label><span>PACE-20 Total (out of 20)</span><strong>17</strong></label>
            <label><span>PACE-20 Percentage</span><strong>85%</strong></label>
          </div>
          <h3>Team Lead Feedback</h3>
          <div className="feedback-detail-grid">
            <label><span>FEEDBACK BY</span><strong>Maya Chen</strong></label>
            <label><span>TEAM LEAD REVIEW SCORE</span><strong>2/2</strong></label>
            <label><span>TEAM LEAD REVIEW STATUS</span><strong className="feedback-detail-complete">Completed</strong></label>
            <label className="feedback-detail-wide"><span>TEAM LEAD FEEDBACK DESCRIPTION</span><p>Consistently completed assigned tasks and maintained good delivery quality throughout the review period.</p></label>
          </div>
          <h3>HR Feedback</h3>
          <div className="feedback-detail-grid">
            <label><span>FEEDBACK BY</span><strong>Gray Williams</strong></label>
            <label><span>HR REVIEW SCORE</span><strong>2/3</strong></label>
            <label><span>HR REVIEW STATUS</span><strong className="feedback-detail-complete">Completed</strong></label>
            <label className="feedback-detail-wide"><span>HR FEEDBACK DESCRIPTION</span><p>Consistently completed assigned tasks and maintained good delivery quality throughout the review period.</p></label>
          </div>
          <h3>Feedback Flow</h3>
          <div className="feedback-flow"><div className="feedback-flow__line" /><span><i>✓</i><b>Team Lead Review</b><small>Completed</small></span><span><i>✓</i><b>HR Review</b><small>Completed</small></span></div>
        </div>
      </section>
    </div>
  );
}

function AppraisalsGrid() {
  const navigate = useNavigate();
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [appraisalType, setAppraisalType] = useState("all");
  const [appraisedBy, setAppraisedBy] = useState("all");
  const [startDate, setStartDate] = useState("2026-11-01");
  const [endDate, setEndDate] = useState("2026-11-06");
  const [page, setPage] = useState(1);
  const [selectedAppraisal, setSelectedAppraisal] = useState<(typeof ALL_APPRAISALS)[number] | null>(null);
  const filtered = ALL_APPRAISALS.filter((row) =>
    `${row.type} ${row.appraisal} ${row.by}`.toLowerCase().includes(search.toLowerCase()) &&
    (appraisalType === "all" || row.type === appraisalType) &&
    (appraisedBy === "all" || row.by === appraisedBy),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const rows = filtered.slice((page - 1) * 10, page * 10);
  return (
    <div className="performance-page">
      <header className="performance-heading">
        <button type="button" className="performance-back" aria-label="Back to Dashboard" onClick={() => navigate("/dashboard")}><ArrowLeftIcon /></button>
        <div><h1>Appraisal Management</h1><p>Employee Appraisals and Review Administration.</p></div>
      </header>
      <section className="performance-grid-card card">
        <div className="performance-grid-card__head">
          <div><h2>My Appraisals</h2><p>10 records per page · Historical appraisal records</p></div>
          <div className="performance-grid-actions">
            <label className="performance-search"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" /></label>
            <button type="button" className="btn-secondary" onClick={() => setFilterOpen(true)}>Filter</button>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table appraisal-table">
            <thead><tr><th>Appraisal Type</th><th>Appraisal</th><th>Appraised By</th><th>Created At</th><th>Action</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={`${row.type}-${row.created}-${row.appraisal}`}><td>{row.type}</td><td>{row.appraisal}</td><td>{row.by}</td><td>{row.created}</td><td><button type="button" className="btn-secondary" onClick={() => setSelectedAppraisal(row)}>View Details</button></td></tr>)}</tbody>
          </table>
        </div>
        <div className="performance-pagination">
          <span>Showing {filtered.length ? (page - 1) * 10 + 1 : 0}-{Math.min(page * 10, filtered.length)} of {filtered.length} records</span>
          <PaginationControls page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      </section>
      {filterOpen && (
        <aside className="appraisal-filter-drawer" role="dialog" aria-label="Filter appraisals">
          <div className="appraisal-filter-drawer__head"><h3>Filter</h3><button type="button" onClick={() => setFilterOpen(false)} aria-label="Close filter">×</button></div>
          <label><span>Start Date</span><input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
          <label><span>End Date</span><input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
          <label><span>Appraisal Type</span><select value={appraisalType} onChange={(event) => { setAppraisalType(event.target.value); setPage(1); }}><option value="all">Select</option><option value="Salary Revision">Salary Revision</option><option value="Promotion">Promotion</option></select></label>
          <label><span>Appraised By</span><select value={appraisedBy} onChange={(event) => { setAppraisedBy(event.target.value); setPage(1); }}><option value="all">Select</option><option value="Alex Martin">Alex Martin</option></select></label>
          <div className="appraisal-filter-drawer__actions">
            <button type="button" className="btn-secondary" onClick={() => { setAppraisalType("all"); setAppraisedBy("all"); setStartDate("2026-11-01"); setEndDate("2026-11-06"); setPage(1); }}>Clear</button>
            <button type="button" className="btn-primary" onClick={() => setFilterOpen(false)}>Apply</button>
          </div>
        </aside>
      )}
      {selectedAppraisal && (
        <div className="performance-modal-backdrop" role="presentation" onMouseDown={() => setSelectedAppraisal(null)}>
          <section className="performance-feedback-modal" role="dialog" aria-modal="true" aria-labelledby="appraisal-modal-title" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <div><h2 id="appraisal-modal-title">Appraisal Details</h2><p>Employee appraisal record.</p></div>
              <button type="button" onClick={() => setSelectedAppraisal(null)} aria-label="Close">×</button>
            </header>
            <div className="performance-feedback-modal__body">
              <div className="performance-summary-grid">
                <label><span>Appraisal Type</span><strong>{selectedAppraisal.type}</strong></label>
                <label><span>Appraisal</span><strong>{selectedAppraisal.appraisal}</strong></label>
                <label><span>Appraised By</span><strong>{selectedAppraisal.by}</strong></label>
                <label><span>Created At</span><strong>{selectedAppraisal.created}</strong></label>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
