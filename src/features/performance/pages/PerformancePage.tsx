import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  BarChartSquareIcon,
  CalendarIcon,
  CloseIcon,
  TrendLineIcon,
} from "@/assets/icons";
import { createPortal } from "react-dom";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PageBackButton } from "@/components/common/PageBackButton";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { ROUTES } from "@/constants/routes";
import { PERFORMANCE_FEEDBACK_RECORDS } from "@/features/performance/data/performanceFeedback.data";
import { performanceDashboardService } from "@/features/performance/services/performanceDashboardService";
import type {
  PerformanceDashboardData,
  PerformanceMonth,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";
import type {
  FeedbackReviewStatus,
  PerformanceFeedbackRecord,
  PerformanceReviewStage,
} from "@/features/performance/types/performanceFeedback.types";
import {
  compareNumberValues,
  numberSortValue,
  prioritySortValue,
  sortRows,
  type SortDirection,
  type SortValue,
} from "@/utils/sorting";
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

function GridFilterPopover({
  label,
  open,
  onOpenChange,
  onBeforeOpen,
  onClear,
  onApply,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBeforeOpen: () => void;
  onClear: () => void;
  onApply: () => void;
  children: ReactNode;
}) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null,
  );
  const popoverId = `grid-filter-${label.toLowerCase()}`;

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }

    const updatePosition = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const popover = popoverRef.current;
      if (!trigger || !popover) return;

      const margin = 12;
      const gap = 8;
      const width = popover.getBoundingClientRect().width;
      const height = popover.getBoundingClientRect().height;
      const left = Math.max(
        margin,
        Math.min(
          trigger.right - width,
          window.innerWidth - width - margin,
        ),
      );
      let top = trigger.bottom + gap;
      if (top + height > window.innerHeight - margin) {
        top = Math.max(margin, trigger.top - height - gap);
      }
      setPosition({ top, left });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        onOpenChange(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <>
      <div className="grid-filter-trigger-wrap" ref={triggerRef}>
        <button
          type="button"
          className="grid-filter-trigger"
          aria-label={`Open ${label.toLowerCase()} filter`}
          aria-expanded={open}
          aria-controls={popoverId}
          onClick={() => {
            if (open) {
              onOpenChange(false);
            } else {
              onBeforeOpen();
              onOpenChange(true);
            }
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 6h14M8 12h8M10 18h4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      {open &&
        createPortal(
          <aside
            id={popoverId}
            ref={popoverRef}
            className="grid-filter-popover"
            role="dialog"
            aria-label={`${label} filters`}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              visibility: position ? "visible" : "hidden",
            }}
          >
            <div className="grid-filter-popover__head">
              <h3>Filter</h3>
              <button
                type="button"
                aria-label="Close filter"
                onClick={() => onOpenChange(false)}
              >
                <CloseIcon />
              </button>
            </div>
            <div className="grid-filter-popover__fields">{children}</div>
            <div className="grid-filter-popover__actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={onClear}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  onApply();
                  onOpenChange(false);
                }}
              >
                Apply
              </button>
            </div>
          </aside>,
          document.body,
        )}
    </>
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
        <PageBackButton
          to={ROUTES.DASHBOARD}
          ariaLabel="Back to Dashboard"
        />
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
  const months = data.months;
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
          breakdown={data.breakdown}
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
  breakdown,
}: {
  months: PerformanceMonth[];
  breakdown: PerformanceDashboardData["breakdown"];
}) {
  const [activeTooltipMonth, setActiveTooltipMonth] = useState<PerformanceMonth | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ left: 8, top: 8 });
  const plotRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const activeColumnRef = useRef<HTMLButtonElement | null>(null);
  const activeMonthKey = activeTooltipMonth
    ? `${activeTooltipMonth.year}-${activeTooltipMonth.label}`
    : null;
  const activeIsReferenceMonth =
    activeTooltipMonth?.label === "Oct" && activeTooltipMonth.year === 2026;
  const activeBreakdown = !activeTooltipMonth
    ? []
    : activeIsReferenceMonth
      ? breakdown
      : [
        {
          label: "Attendance & Punctuality",
          score: `${activeTooltipMonth.attendance} / 5`,
          percentage: `${((activeTooltipMonth.attendance / 5) * 25).toFixed(1)}%`,
        },
        {
          label: "Production / Delivery",
          score: `${activeTooltipMonth.delivery} / 5`,
          percentage: `${((activeTooltipMonth.delivery / 5) * 25).toFixed(1)}%`,
        },
        {
          label: "Quality",
          score: `${activeTooltipMonth.quality} / 5`,
          percentage: `${((activeTooltipMonth.quality / 5) * 25).toFixed(1)}%`,
        },
      ];
  const paceScore = activeTooltipMonth
    ? activeIsReferenceMonth
      ? `${breakdown.reduce(
          (total, item) => total + Number(item.score.split("/")[0].trim()),
          0,
        ).toFixed(1)} / 20`
      : `${((activeTooltipMonth.pacePercentage / 100) * 20).toFixed(1)} / 20`
    : "";

  useLayoutEffect(() => {
    if (!activeTooltipMonth) return;

    const updateTooltipPosition = () => {
      const plot = plotRef.current;
      const scroll = scrollRef.current;
      const tooltip = tooltipRef.current;
      const column = activeColumnRef.current;
      const bar = column?.querySelector<HTMLElement>(
        ".performance-dashboard__trend-bar",
      );
      if (!plot || !scroll || !tooltip || !bar) return;

      const plotRect = plot.getBoundingClientRect();
      const scrollRect = scroll.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const tooltipWidth = tooltipRect.width || 246;
      const tooltipHeight = tooltipRect.height || 120;
      const visibleLeft = Math.max(plotRect.left, scrollRect.left, 8);
      const visibleRight = Math.min(
        plotRect.right,
        scrollRect.right,
        window.innerWidth - 8,
      );
      const minLeft = visibleLeft - plotRect.left + 8;
      const maxLeft = visibleRight - plotRect.left - tooltipWidth - 8;
      const spaceOnLeft = barRect.left - visibleLeft;
      const spaceOnRight = visibleRight - barRect.right;
      let left =
        barRect.left -
        plotRect.left +
        barRect.width / 2 -
        tooltipWidth / 2;

      if (spaceOnRight >= tooltipWidth + 8 && spaceOnRight >= spaceOnLeft) {
        left = barRect.right - plotRect.left + 8;
      } else if (spaceOnLeft >= tooltipWidth + 8) {
        left = barRect.left - plotRect.left - tooltipWidth - 8;
      }

      const visibleTop = Math.max(plotRect.top, scrollRect.top, 8);
      const visibleBottom = Math.min(
        plotRect.bottom,
        scrollRect.bottom,
        window.innerHeight - 8,
      );
      const minTop = visibleTop - plotRect.top + 8;
      const maxTop = visibleBottom - plotRect.top - tooltipHeight - 8;
      const top = barRect.top - plotRect.top + 8;

      setTooltipPosition({
        left: Math.max(minLeft, Math.min(left, Math.max(minLeft, maxLeft))),
        top: Math.max(minTop, Math.min(top, Math.max(minTop, maxTop))),
      });
    };

    const scrollContainer = scrollRef.current;
    updateTooltipPosition();
    window.addEventListener("resize", updateTooltipPosition);
    scrollContainer?.addEventListener("scroll", updateTooltipPosition);
    return () => {
      window.removeEventListener("resize", updateTooltipPosition);
      scrollContainer?.removeEventListener("scroll", updateTooltipPosition);
    };
  }, [activeTooltipMonth]);

  return (
    <div className="performance-dashboard__trend-chart-scroll" ref={scrollRef}>
      <div className={`performance-dashboard__trend-chart ${months.length > 6 ? "is-long-range" : ""}`}>
        <div className="performance-dashboard__trend-axis" aria-hidden="true">
          {[100, 80, 60, 40, 20, 0].map((tick) => <span key={tick}>{tick}%</span>)}
        </div>
        <div
          className="performance-dashboard__trend-plot"
          role="group"
          aria-label="Monthly PACE-20 percentages"
          ref={plotRef}
          onMouseLeave={() => setActiveTooltipMonth(null)}
          onBlur={(event) => {
            if (
              !(event.relatedTarget instanceof Node) ||
              !event.currentTarget.contains(event.relatedTarget)
            ) {
              setActiveTooltipMonth(null);
            }
          }}
        >
          {months.map((month) => {
            const monthKey = `${month.year}-${month.label}`;
            return (
              <button
                type="button"
                className="performance-dashboard__trend-column"
                key={monthKey}
                aria-label={`${month.label} ${month.year}: ${month.pacePercentage}%`}
                aria-describedby={activeMonthKey === monthKey ? "performance-trend-tooltip" : undefined}
                onMouseEnter={(event) => {
                  activeColumnRef.current = event.currentTarget;
                  setActiveTooltipMonth(month);
                }}
                onFocus={(event) => {
                  activeColumnRef.current = event.currentTarget;
                  setActiveTooltipMonth(month);
                }}
              >
                <strong style={{ bottom: `calc(${month.pacePercentage}% + 6px)` }}>{month.pacePercentage}%</strong>
                <span className="performance-dashboard__trend-bar" style={{ height: `${month.pacePercentage}%` }} />
                <span className="performance-dashboard__trend-month">{month.label}</span>
              </button>
            );
          })}
          {activeTooltipMonth && (
            <div
              className="performance-dashboard__tooltip"
              id="performance-trend-tooltip"
              role="tooltip"
              aria-label={`${activeTooltipMonth.label} ${activeTooltipMonth.year} PACE-20 score details`}
              ref={tooltipRef}
              style={{ left: `${tooltipPosition.left}px`, top: `${tooltipPosition.top}px` }}
            >
              <strong>{activeTooltipMonth.label} {activeTooltipMonth.year} · PACE-20 · {paceScore}</strong>
              {activeBreakdown.map((item) => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <b>{item.score} · {item.percentage}</b>
                </div>
              ))}
            </div>
          )}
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
  const [activePoint, setActivePoint] = useState<{
    index: number;
    series: "attendance" | "punctuality" | "delivery" | "quality";
  } | null>(null);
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
  const activeMonth = activePoint ? months[activePoint.index] : null;
  const tooltipId = `performance-${averageLabel}-tooltip`;
  const isActive = (series: NonNullable<typeof activePoint>["series"], index: number) =>
    activePoint?.series === series && activePoint.index === index;
  const showTooltipFor = (
    index: number,
    series: NonNullable<typeof activePoint>["series"],
  ) => setActivePoint({ index, series });

  return (
    <article className="performance-dashboard__breakdown card">
      <SectionHeading icon={icon} title={title} subtitle={subtitle} />
      <div className="performance-dashboard__mini-chart-wrap">
        <svg
          className="performance-dashboard__mini-chart"
          viewBox={`0 0 ${chartWidth} 176`}
          role="group"
          aria-label={`${title} monthly scores: ${months.map((month, index) => `${month.label} ${values[index]}`).join(", ")}${lineValues ? `; Punctuality scores: ${months.map((month, index) => `${month.label} ${lineValues[index]}`).join(", ")}` : ""}`}
          onMouseLeave={() => setActivePoint(null)}
          onBlur={(event) => {
            if (
              !(event.relatedTarget instanceof Node) ||
              !event.currentTarget.contains(event.relatedTarget)
            ) {
              setActivePoint(null);
            }
          }}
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
              <g
                key={`${months[index].label}-bar`}
                role="button"
                tabIndex={0}
                aria-label={`${months[index].label} ${months[index].year} attendance: ${value} / 5`}
                aria-describedby={isActive("attendance", index) ? tooltipId : undefined}
                onMouseEnter={() => showTooltipFor(index, "attendance")}
                onFocus={() => showTooltipFor(index, "attendance")}
              >
                <rect
                  x={x - 11}
                  y={y}
                  width="22"
                  height={chartBottom - y}
                  rx="4"
                  className={`performance-dashboard__mini-bar${isActive("attendance", index) ? " is-active" : ""}`}
                />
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
          {mode !== "points" && (mode === "line" ? values : lineValues ?? []).map((value, index) => {
            const series = mode === "line" ? "delivery" : "punctuality";
            return (
              <g
                key={`${months[index].label}-point`}
                role="button"
                tabIndex={0}
                aria-label={`${months[index].label} ${months[index].year} ${series}: ${value} / 5`}
                aria-describedby={isActive(series, index) ? tooltipId : undefined}
                onMouseEnter={() => showTooltipFor(index, series)}
                onFocus={() => showTooltipFor(index, series)}
              >
                <circle
                  cx={xForIndex(index)}
                  cy={yForValue(value)}
                  r="10"
                  className="performance-dashboard__mini-hit-target"
                />
                <circle
                  cx={xForIndex(index)}
                  cy={yForValue(value)}
                  r="4"
                  className={`performance-dashboard__mini-point${isActive(series, index) ? " is-active" : ""}`}
                />
              </g>
            );
          })}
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
            <g
              key={`${months[index].label}-quality`}
              role="button"
              tabIndex={0}
              aria-label={`${months[index].label} ${months[index].year} quality: ${value} / 5`}
              aria-describedby={isActive("quality", index) ? tooltipId : undefined}
              onMouseEnter={() => showTooltipFor(index, "quality")}
              onFocus={() => showTooltipFor(index, "quality")}
            >
              <line
                x1={xForIndex(index)}
                x2={xForIndex(index)}
                y1={yForValue(value)}
                y2={chartBottom}
                className="performance-dashboard__mini-hit-stem"
              />
              <line
                x1={xForIndex(index)}
                x2={xForIndex(index)}
                y1={yForValue(value)}
                y2={chartBottom}
                className={`performance-dashboard__mini-stem${isActive("quality", index) ? " is-active" : ""}`}
              />
              <circle
                cx={xForIndex(index)}
                cy={yForValue(value)}
                r="10"
                className="performance-dashboard__mini-hit-target"
              />
              <circle
                cx={xForIndex(index)}
                cy={yForValue(value)}
                r="5"
                className={`performance-dashboard__mini-point${isActive("quality", index) ? " is-active" : ""}`}
              />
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
        {activePoint && activeMonth && (
          <div className="performance-dashboard__mini-tooltip" id={tooltipId} role="tooltip">
            <strong>{activeMonth.label} {activeMonth.year}</strong>
            {activePoint.series === "attendance" || activePoint.series === "punctuality" ? (
              <>
                <span>Attendance: {activeMonth.attendance} / 5</span>
                <span>Punctuality: {activeMonth.punctuality} / 5</span>
              </>
            ) : (
              <span>
                {activePoint.series === "delivery" ? "Production / Delivery" : "Quality"}:{" "}
                {values[activePoint.index]} / 5
              </span>
            )}
          </div>
        )}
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

function FeedbackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function feedbackStatusClass(status: FeedbackReviewStatus): string {
  return `feedback-status feedback-status--${status.toLowerCase().replace(/\s+/g, "-")}`;
}

function feedbackStatusLabel(
  status: FeedbackReviewStatus,
  pendingLabel = "Pending",
): string {
  return status === "Pending" ? pendingLabel : status;
}

function FeedbackStatusBadge({
  status,
  label = status,
}: {
  status: FeedbackReviewStatus;
  label?: string;
}) {
  return <span className={feedbackStatusClass(status)}>{label}</span>;
}

function getOverallReviewStatus(
  record: Pick<
    PerformanceFeedbackRecord,
    "teamLead" | "hr" | "overallStatus"
  >,
): FeedbackReviewStatus {
  if (record.overallStatus) return record.overallStatus;

  const statuses = [record.teamLead.status, record.hr.status];
  if (statuses.every((status) => status === "Completed")) return "Completed";
  if (statuses.includes("Rejected")) return "Rejected";
  if (statuses.includes("Pending")) return "Pending";
  return "Not sent";
}

function incompleteReviewLabel(record: PerformanceFeedbackRecord): string {
  if (record.teamLead.status === "Pending") return "Pending Team Lead Review";
  if (record.hr.status === "Pending") return "Pending HR Review";
  if (
    record.teamLead.status === "Rejected" ||
    record.hr.status === "Rejected"
  ) {
    return "Rejected";
  }
  if (
    record.teamLead.status === "Not sent" ||
    record.hr.status === "Not sent"
  ) {
    return "Not sent";
  }
  return "Pending Review";
}

function reviewStageSummary(stage: PerformanceReviewStage): string {
  if (stage.status === "Completed") return stage.feedback.score;
  return feedbackStatusLabel(stage.status, "Pending Review");
}

function getMonthOrdinal(value: string): number | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.getFullYear() * 12 + date.getMonth();
}

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

function monthSortValue(value: string): number | null {
  const match = /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/i.exec(
    value.trim(),
  );
  if (!match) return null;
  const monthIndex = MONTH_NAMES.indexOf(match[1].toLowerCase());
  return monthIndex < 0 ? null : Number(match[2]) * 12 + monthIndex;
}

const FEEDBACK_STATUS_ORDER = ["Not sent", "Pending", "Completed", "Rejected"];

type FeedbackSortKey =
  | "month"
  | "attendance"
  | "paceScore"
  | "percentage"
  | "teamLead"
  | "hr";

interface FeedbackSort {
  key: FeedbackSortKey;
  direction: Exclude<SortDirection, null>;
}

function feedbackSortValue(
  row: PerformanceFeedbackRecord,
  key: FeedbackSortKey,
): SortValue {
  switch (key) {
    case "month":
      return monthSortValue(row.month);
    case "attendance":
      return numberSortValue(row.attendance);
    case "paceScore":
      return row.paceScore;
    case "percentage":
      return numberSortValue(row.percentage);
    case "teamLead":
      return prioritySortValue(row.teamLead.status, FEEDBACK_STATUS_ORDER);
    case "hr":
      return prioritySortValue(row.hr.status, FEEDBACK_STATUS_ORDER);
  }
}

function toDateInputValue(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function FeedbackGrid() {
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [tlFilter, setTlFilter] = useState("all");
  const [hrFilter, setHrFilter] = useState("all");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [draftTlFilter, setDraftTlFilter] = useState("all");
  const [draftHrFilter, setDraftHrFilter] = useState("all");
  const [draftStartDateFilter, setDraftStartDateFilter] = useState("");
  const [draftEndDateFilter, setDraftEndDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<FeedbackSort | null>(null);
  const [selected, setSelected] = useState<PerformanceFeedbackRecord | null>(
    null,
  );
  const filtered = useMemo(
    () =>
      PERFORMANCE_FEEDBACK_RECORDS.filter(
        (row) => {
          const monthOrdinal = getMonthOrdinal(row.month);
          const startMonthOrdinal = startDateFilter
            ? getMonthOrdinal(startDateFilter)
            : null;
          const endMonthOrdinal = endDateFilter
            ? getMonthOrdinal(endDateFilter)
            : null;
          return (
            row.month.toLowerCase().includes(search.toLowerCase()) &&
            (tlFilter === "all" || row.teamLead.status === tlFilter) &&
            (hrFilter === "all" || row.hr.status === hrFilter) &&
            (!startDateFilter ||
              (monthOrdinal !== null &&
                startMonthOrdinal !== null &&
                monthOrdinal >= startMonthOrdinal)) &&
            (!endDateFilter ||
              (monthOrdinal !== null &&
                endMonthOrdinal !== null &&
                monthOrdinal <= endMonthOrdinal))
          );
        },
      ),
    [endDateFilter, hrFilter, search, startDateFilter, tlFilter],
  );
  function toggleSort(key: FeedbackSortKey) {
    setPage(1);
    setSort((current) => {
      if (!current || current.key !== key) {
        return { key, direction: "ascending" };
      }
      if (current.direction === "ascending") {
        return { ...current, direction: "descending" };
      }
      return null;
    });
  }

  const sorted = useMemo(
    () =>
      sortRows(
        filtered,
        sort?.direction ?? null,
        (row) => (sort ? feedbackSortValue(row, sort.key) : null),
        compareNumberValues,
      ),
    [filtered, sort],
  );
  const pageCount = Math.max(1, Math.ceil(sorted.length / 10));
  const rows = sorted.slice((page - 1) * 10, page * 10);
  const renderSortHeader = (label: string, key: FeedbackSortKey) => (
    <SortableTableHeader
      label={label}
      direction={sort?.key === key ? sort.direction : null}
      onSort={() => toggleSort(key)}
    />
  );

  return (
    <div className="performance-page">
      <header className="performance-heading">
        <PageBackButton
          to={ROUTES.DASHBOARD}
          ariaLabel="Back to Dashboard"
        />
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
            <GridFilterPopover
              label="Feedback"
              open={filterOpen}
              onOpenChange={setFilterOpen}
              onBeforeOpen={() => {
                setDraftTlFilter(tlFilter);
                setDraftHrFilter(hrFilter);
                setDraftStartDateFilter(startDateFilter);
                setDraftEndDateFilter(endDateFilter);
              }}
              onClear={() => {
                setDraftTlFilter("all");
                setDraftHrFilter("all");
                setDraftStartDateFilter("");
                setDraftEndDateFilter("");
              }}
              onApply={() => {
                setTlFilter(draftTlFilter);
                setHrFilter(draftHrFilter);
                setStartDateFilter(draftStartDateFilter);
                setEndDateFilter(draftEndDateFilter);
                setPage(1);
              }}
            >
              <label>
                <span>Start Date</span>
                <DateFilterInput
                  ariaLabel="Feedback start date"
                  value={draftStartDateFilter}
                  onChange={setDraftStartDateFilter}
                />
              </label>
              <label>
                <span>End Date</span>
                <DateFilterInput
                  ariaLabel="Feedback end date"
                  value={draftEndDateFilter}
                  onChange={setDraftEndDateFilter}
                />
              </label>
              <label>
                <span>TL Feedback</span>
                <select
                  value={draftTlFilter}
                  onChange={(event) => setDraftTlFilter(event.target.value)}
                >
                  <option value="all">Select</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="Not sent">Not sent</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </label>
              <label>
                <span>HR Feedback</span>
                <select
                  value={draftHrFilter}
                  onChange={(event) => setDraftHrFilter(event.target.value)}
                >
                  <option value="all">Select</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="Not sent">Not sent</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </label>
            </GridFilterPopover>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table">
            <thead>
              <tr>
                {renderSortHeader("Month", "month")}
                {renderSortHeader("Attendance", "attendance")}
                {renderSortHeader("PACE-20 Score", "paceScore")}
                {renderSortHeader("PACE-20 Percentage", "percentage")}
                {renderSortHeader("TL Feedback", "teamLead")}
                {renderSortHeader("HR Feedback", "hr")}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month} onClick={() => setSelected(row)}>
                  <td>{row.month}</td><td>{row.attendance}</td><td>{row.paceScore}</td><td>{row.percentage}</td>
                  <td><FeedbackStatusBadge status={row.teamLead.status} /></td>
                  <td><FeedbackStatusBadge status={row.hr.status} /></td>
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

      {selected && (
        <FeedbackModal record={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function ReviewFeedbackSection({
  title,
  stage,
  role,
}: {
  title: string;
  stage: PerformanceReviewStage;
  role: "Team Lead" | "HR";
}) {
  const statusLabel = feedbackStatusLabel(stage.status, "Pending Review");
  const fieldPrefix = role === "Team Lead" ? "TEAM LEAD" : "HR";

  return (
    <>
      <h3>{title}</h3>
      <div className="feedback-detail-grid">
        {stage.status === "Completed" ? (
          <>
            <label>
              <span>FEEDBACK BY</span>
              <strong>{stage.feedback.reviewer}</strong>
            </label>
            <label>
              <span>{fieldPrefix} REVIEW SCORE</span>
              <strong>{stage.feedback.score}</strong>
            </label>
            <label>
              <span>{fieldPrefix} REVIEW STATUS</span>
              <FeedbackStatusBadge status={stage.status} />
            </label>
            <label className="feedback-detail-wide">
              <span>{fieldPrefix} FEEDBACK DESCRIPTION</span>
              <p>{stage.feedback.description}</p>
            </label>
          </>
        ) : (
          <label className="feedback-detail-status">
            <span>{fieldPrefix} REVIEW STATUS</span>
            <FeedbackStatusBadge status={stage.status} label={statusLabel} />
          </label>
        )}
      </div>
    </>
  );
}

function FeedbackFlow({
  teamLead,
  hr,
}: {
  teamLead: PerformanceReviewStage;
  hr: PerformanceReviewStage;
}) {
  const stages = [teamLead, hr];
  const overallStatus =
    teamLead.status === "Completed" && hr.status === "Completed"
      ? "Completed"
      : getOverallReviewStatus({ teamLead, hr });
  const message =
    overallStatus === "Completed"
      ? "Team Lead and HR reviews are complete."
      : teamLead.status === "Completed" && hr.status === "Pending"
        ? "Team Lead review is complete. HR feedback is pending."
        : teamLead.status === "Completed" && hr.status === "Not sent"
          ? "Team Lead review is complete. HR feedback has not been sent."
          : teamLead.status === "Pending" && hr.status === "Not sent"
            ? "Team Lead review is pending. HR feedback has not been sent."
            : teamLead.status === "Pending" && hr.status === "Pending"
              ? "Both Team Lead and HR reviews are pending."
              : overallStatus === "Rejected"
                ? "A review has been rejected and requires follow-up."
                : "Feedback is awaiting completion.";

  return (
    <div className="feedback-flow-card">
      <div className="feedback-flow">
        <div className="feedback-flow__line" aria-hidden="true">
          {stages.map((stage, index) => (
            <span
              className={`${feedbackStatusClass(stage.status)} feedback-flow__line-segment`}
              key={`${stage.status}-${index}`}
            />
          ))}
        </div>
        {[
          { title: "Team Lead Review", stage: teamLead },
          { title: "HR Review", stage: hr },
        ].map(({ title, stage }) => (
          <span className="feedback-flow__stage" key={title}>
            <i
              className={`${feedbackStatusClass(stage.status)} feedback-flow__icon`}
              aria-hidden="true"
            >
              {stage.status === "Completed"
                ? "✓"
                : stage.status === "Rejected"
                  ? "×"
                  : stage.status === "Pending"
                    ? "!"
                    : "–"}
            </i>
            <b>{title}</b>
            <small
              className={`${feedbackStatusClass(stage.status)} feedback-flow__label`}
            >
              {feedbackStatusLabel(stage.status, "Pending Review")}
            </small>
          </span>
        ))}
      </div>
      <p className="feedback-flow__message">{message}</p>
    </div>
  );
}

function FeedbackModal({
  record,
  onClose,
}: {
  record: PerformanceFeedbackRecord;
  onClose: () => void;
}) {
  const overallStatus = getOverallReviewStatus(record);
  const allReviewsCompleted =
    record.teamLead.status === "Completed" && record.hr.status === "Completed";
  const incompleteLabel = incompleteReviewLabel(record);

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="performance-feedback-modal" role="dialog" aria-modal="true" aria-labelledby="feedback-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <header>
          <div>
            <h2 id="feedback-modal-title">Employee Feedback Details</h2>
            <p>View My Performance And Feedback.</p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            <div className="performance-feedback-modal__current-status">
              <span>Current Review Status</span>
              <FeedbackStatusBadge status={overallStatus} />
            </div>
            <button type="button" onClick={onClose} aria-label="Close">×</button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label><span>Employee Name</span><strong>{record.employeeName}</strong></label>
            <label><span>Employee ID</span><strong>{record.employeeId}</strong></label>
            <label><span>Month</span><strong>{record.month}</strong></label>
            <label><span>Working Days</span><strong>{record.workingDays}</strong></label>
            <label><span>Attendance &amp; Punctuality</span><strong>{record.attendancePunctuality}</strong></label>
            <label><span>Production / Delivery</span><strong>{record.productionDelivery}</strong></label>
            <label><span>Quality</span><strong>{record.quality}</strong></label>
            <label>
              <span>Team Lead Review</span>
              {record.teamLead.status === "Completed" ? (
                <strong>{reviewStageSummary(record.teamLead)}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={record.teamLead.status}
                  label={reviewStageSummary(record.teamLead)}
                />
              )}
            </label>
            <label>
              <span>HR Review (maximum 3)</span>
              {record.hr.status === "Completed" ? (
                <strong>{reviewStageSummary(record.hr)}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={record.hr.status}
                  label={reviewStageSummary(record.hr)}
                />
              )}
            </label>
            <label>
              <span>PACE-20 Total (out of 20)</span>
              {allReviewsCompleted ? (
                <strong>{record.paceScore}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={overallStatus}
                  label={incompleteLabel}
                />
              )}
            </label>
            <label>
              <span>PACE-20 Percentage</span>
              {allReviewsCompleted ? (
                <strong>{record.percentage}</strong>
              ) : (
                <FeedbackStatusBadge
                  status={overallStatus}
                  label={incompleteLabel}
                />
              )}
            </label>
          </div>
          <ReviewFeedbackSection
            title="Team Lead Feedback"
            stage={record.teamLead}
            role="Team Lead"
          />
          <ReviewFeedbackSection title="HR Feedback" stage={record.hr} role="HR" />
          <h3>Feedback Flow</h3>
          <FeedbackFlow teamLead={record.teamLead} hr={record.hr} />
        </div>
      </section>
    </div>
  );
}

function AppraisalsGrid() {
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const defaultFilters = {
    appraisalType: "all",
    appraisedBy: "all",
    startDate: "",
    endDate: "",
  };
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [draftFilters, setDraftFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [selectedAppraisal, setSelectedAppraisal] = useState<(typeof ALL_APPRAISALS)[number] | null>(null);
  const filtered = ALL_APPRAISALS.filter((row) => {
    const createdDate = toDateInputValue(row.created);
    return (
      `${row.type} ${row.appraisal} ${row.by}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (appliedFilters.appraisalType === "all" ||
        row.type === appliedFilters.appraisalType) &&
      (appliedFilters.appraisedBy === "all" ||
        row.by === appliedFilters.appraisedBy) &&
      (!appliedFilters.startDate ||
        (createdDate !== "" && createdDate >= appliedFilters.startDate)) &&
      (!appliedFilters.endDate ||
        (createdDate !== "" && createdDate <= appliedFilters.endDate))
    );
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10));
  const rows = filtered.slice((page - 1) * 10, page * 10);
  return (
    <div className="performance-page">
      <header className="performance-heading">
        <PageBackButton
          to={ROUTES.DASHBOARD}
          ariaLabel="Back to Dashboard"
        />
        <div><h1>Appraisal Management</h1><p>Employee Appraisals and Review Administration.</p></div>
      </header>
      <section className="performance-grid-card card">
        <div className="performance-grid-card__head">
          <div><h2>My Appraisals</h2><p>10 records per page · Historical appraisal records</p></div>
          <div className="performance-grid-actions">
            <label className="performance-search"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search" /></label>
            <GridFilterPopover
              label="Appraisals"
              open={filterOpen}
              onOpenChange={setFilterOpen}
              onBeforeOpen={() => setDraftFilters({ ...appliedFilters })}
              onClear={() => setDraftFilters({ ...defaultFilters })}
              onApply={() => {
                setAppliedFilters({ ...draftFilters });
                setPage(1);
              }}
            >
              <label>
                <span>Start Date</span>
                <DateFilterInput
                  ariaLabel="Appraisals start date"
                  value={draftFilters.startDate}
                  onChange={(startDate) =>
                    setDraftFilters({ ...draftFilters, startDate })
                  }
                />
              </label>
              <label>
                <span>End Date</span>
                <DateFilterInput
                  ariaLabel="Appraisals end date"
                  value={draftFilters.endDate}
                  onChange={(endDate) =>
                    setDraftFilters({ ...draftFilters, endDate })
                  }
                />
              </label>
              <label>
                <span>Appraisal Type</span>
                <select
                  value={draftFilters.appraisalType}
                  onChange={(event) =>
                    setDraftFilters({
                      ...draftFilters,
                      appraisalType: event.target.value,
                    })
                  }
                >
                  <option value="all">Select</option>
                  <option value="Salary Revision">Salary Revision</option>
                  <option value="Promotion">Promotion</option>
                </select>
              </label>
              <label>
                <span>Appraised By</span>
                <select
                  value={draftFilters.appraisedBy}
                  onChange={(event) =>
                    setDraftFilters({
                      ...draftFilters,
                      appraisedBy: event.target.value,
                    })
                  }
                >
                  <option value="all">Select</option>
                  <option value="Alex Martin">Alex Martin</option>
                </select>
              </label>
            </GridFilterPopover>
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
