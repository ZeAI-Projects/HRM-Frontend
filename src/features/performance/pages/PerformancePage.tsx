import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { hasHrWorkspace } from "@/features/authentication/utils/roleAccess";
import { rowActivationProps } from "@/utils/rowActivation";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import {
  BarChartSquareIcon,
  CalendarIcon,
  CloseIcon,
  TrendLineIcon,
} from "@/assets/icons";
import { createPortal } from "react-dom";
import { DateFilterInput } from "@/components/common/DateFilterInput";
import { PageBackButton } from "@/components/common/PageBackButton";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SortableTableHeader } from "@/components/common/SortableTableHeader";
import { ROUTES } from "@/constants/routes";
import { useAppSelector } from "@/hooks/useAppSelector";
import { PERFORMANCE_FEEDBACK_RECORDS } from "@/features/performance/data/performanceFeedback.data";
import { performanceDashboardService } from "@/features/performance/services/performanceDashboardService";
import type {
  PerformanceDashboardData,
  PerformanceMonth,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";
import type {
  FeedbackReviewStatus,
  PerformanceFeedbackDetails,
  PerformanceFeedbackRecord,
  PerformanceReviewStage,
} from "@/features/performance/types/performanceFeedback.types";
import {
  HR_APPRAISAL_EMPLOYEES,
  HR_APPRAISAL_PERIODS,
  HR_APPRAISAL_RECORDS,
  HR_APPRAISAL_STATUSES,
  HR_APPRAISERS,
  type HrAppraisalRecord,
  type HrAppraisalStatus,
} from "@/features/performance/data/hrAppraisals.data";
import {
  compareNumberValues,
  compareTextValues,
  dateSortValue,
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

const APPRAISALS = [
  { type: "Salary Revision", appraisal: "10%", by: "Gray Williams", created: "27 Jul 2026" },
  { type: "Promotion", appraisal: "Senior Manager", by: "Gray Williams", created: "12 May 2026" },
  { type: "Salary Revision", appraisal: "5%", by: "Gray Williams", created: "10 March 2026" },
  { type: "Salary Revision", appraisal: "2%", by: "Gray Williams", created: "05 Jan 2026" },
  { type: "Salary Revision", appraisal: "3%", by: "Gray Williams", created: "15 Dec 2026" },
  { type: "Promotion", appraisal: "Manager", by: "Gray Williams", created: "13 Dec 2026" },
  { type: "Salary Revision", appraisal: "4%", by: "Gray Williams", created: "12 Dec 2026" },
  { type: "Salary Revision", appraisal: "6%", by: "Gray Williams", created: "08 Nov 2026" },
  { type: "Salary Revision", appraisal: "7%", by: "Gray Williams", created: "22 Oct 2026" },
  { type: "Promotion", appraisal: "Senior Associate", by: "Gray Williams", created: "19 Sep 2026" },
] as const;

const ALL_APPRAISALS: Array<{ type: "Salary Revision" | "Promotion"; appraisal: string; by: string; created: string }> =
  [...APPRAISALS];
for (let index = 11; index <= 90; index += 1) {
  ALL_APPRAISALS.push({
    type: index % 4 === 0 ? "Promotion" : "Salary Revision",
    appraisal: index % 4 === 0 ? "Manager" : `${(index % 8) + 2}%`,
    by: "Gray Williams",
    created: `0${(index % 9) + 1} Oct 2026`,
  });
}

type AppraisalRecord = (typeof ALL_APPRAISALS)[number];
type AppraisalSortKey = "type" | "appraisal" | "by" | "created";

interface AppraisalSort {
  key: AppraisalSortKey;
  direction: Exclude<SortDirection, null>;
}

function appraisalSortValue(
  row: AppraisalRecord,
  key: AppraisalSortKey,
): SortValue {
  switch (key) {
    case "type":
      return row.type;
    case "appraisal":
      return row.appraisal;
    case "by":
      return row.by;
    case "created":
      return dateSortValue(row.created);
  }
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
            className={`grid-filter-popover${label === "Feedback" ? " grid-filter-popover--feedback" : ""}`}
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
  const role = useAppSelector((state) => state.auth.session.user.role);
  if (view === "dashboard") return <PerformanceDashboard />;
  if (view === "performance") return <FeedbackGrid />;
  return hasHrWorkspace(role) ? <HrAppraisalsPage /> : <AppraisalsGrid />;
}

function PerformanceDashboard() {
  const user = useAppSelector((state) => state.auth.session.user);
  const isHrExecutive = hasHrWorkspace(user.role);
  const [period, setPeriod] = useState<PerformancePeriod>("6");
  const [audience, setAudience] = useState<"my" | "team-leads" | "employees">("my");
  const [selectedLeads, setSelectedLeads] = useState(["Alex Martin", "Divya Menon"]);
  const [selectedResources, setSelectedResources] = useState([
    "Maya Chen",
    "John Doe",
    "Ravi Kumar",
    "Neha Paul",
  ]);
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
        <PageBackButton to={ROUTES.DASHBOARD} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Performance Dashboard</h1>
          <p>
            {isHrExecutive
              ? "Track your monthly PACE-20 score and feedback from HR."
              : "Track your monthly PACE-20 score and feedback from your Team Lead and HR."}
          </p>
        </div>
        {!isHrExecutive && (
          <PerformancePeriodSelector period={period} onChange={setPeriod} />
        )}
      </header>

      {isHrExecutive && (
        <div className="performance-dashboard__audience-row">
          <nav className="performance-dashboard__audience-tabs" aria-label="Performance dashboard view">
            {([
              ["my", "My Dashboard"],
              ["team-leads", "Team Lead Dashboard"],
              ["employees", "Employee Dashboard"],
            ] as const).map(([value, label]) => (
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
                  { name: "Alex Martin", id: "AM", detail: "12 resources" },
                  { name: "Priya Raman", id: "PR", detail: "9 resources" },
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
                  { name: "Sana Iqbal", id: "ZeAI011" },
                  { name: "Ravi Kumar", id: "ZeAI103" },
                  { name: "Neha Paul", id: "ZeAI121" },
                ]}
                selected={selectedResources}
                onChange={setSelectedResources}
                searchPlaceholder="Search name or employee ID"
              />
            )}
            <PerformancePeriodSelector period={period} onChange={setPeriod} />
          </div>
        </div>
      )}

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
        !isHrExecutive || audience === "employees" ? (
          selectedResources.length > 0 ? (
            <PerformanceDashboardContent
              data={adjustDashboardForResources(dashboard, selectedResources)}
              executiveResourceView={isHrExecutive}
              resources={isHrExecutive ? selectedResources : undefined}
            />
          ) : (
            <PerformanceSelectionEmpty label="resources" />
          )
        ) : audience === "team-leads" ? (
          selectedLeads.length > 0 ? (
            <TeamLeadDashboardContent period={period} selectedLeads={selectedLeads} />
          ) : (
            <PerformanceSelectionEmpty label="team leads" />
          )
        ) : (
          <HrDashboardContent period={period} />
        )
      )}
    </div>
  );
}

function PerformancePeriodSelector({
  period,
  onChange,
}: {
  period: PerformancePeriod;
  onChange: (period: PerformancePeriod) => void;
}) {
  return (
    <div className="performance-dashboard__periods" role="group" aria-label="Reporting period">
      {(["3", "6", "12"] as const).map((range) => (
        <button
          type="button"
          className={period === range ? "is-active" : ""}
          aria-pressed={period === range}
          key={range}
          onClick={() => onChange(range)}
        >
          Last {range} months
        </button>
      ))}
    </div>
  );
}

interface PerformanceFilterOption {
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
  options: PerformanceFilterOption[];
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
        <span>{selected.length} {noun}</span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7 5 5 5-5" /></svg>
      </button>
      {open && (
        <div className="performance-dashboard__multi-select-menu">
          <label className="performance-dashboard__multi-select-search">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>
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
                <span className="performance-dashboard__multi-select-avatar">{option.id.slice(0, 2).toUpperCase()}</span>
                <strong>{option.name}</strong>
                <small>{option.detail ?? option.id}</small>
              </label>
            ))}
            {visibleOptions.length === 0 && <p>No matches.</p>}
          </div>
          <footer>
            <button type="button" onClick={() => setDraft(options.map((option) => option.name))}>Select all</button>
            <button type="button" onClick={() => setDraft([])}>Clear</button>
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
const OVERVIEW_MONTHS_12 = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", ...OVERVIEW_MONTHS];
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

type TrendTooltipDetail = {
  heading: string;
  total: string;
  percent: string;
  rows: { label: string; score: string; percent: string }[];
};

const HR_TREND_CATEGORIES = [
  { label: "Overall Dept Emp Performance", key: "employeePerformance", max: 8 },
  { label: "Dept Productivity & Target Achievement", key: "productivity", max: 4 },
  { label: "Team Leader Performance & Accountability", key: "accountability", max: 3 },
  { label: "Dept Quality & Operational Efficiency", key: "quality", max: 3 },
  { label: "Leadership, Planning & Emp Development", key: "leadership", max: 2 },
] as const;

/** Latest month (Oct 2026): the PACE-20 reference breakdown shown on the KPI card (17.5 / 20 = 88%). */
const HR_OCTOBER_SCORES = [7, 3, 3, 2.5, 2];

const formatScore = (value: number) => String(Number(value.toFixed(1)));

type TrendCategory = { label: string; key: string; max: number };

const TEAM_LEAD_TREND_CATEGORIES: readonly TrendCategory[] = [
  { label: "Team Employee Performance", key: "employeePerformance", max: 8 },
  { label: "Team Productivity & Target", key: "productivity", max: 4 },
  { label: "Team Quality & Errors", key: "quality", max: 3 },
  { label: "Team Attendance & Discipline", key: "attendance", max: 2 },
  { label: "Team Management & Development", key: "leadership", max: 3 },
];

/** Latest month (Oct 2026) for a team lead: 17.5 / 20 = 88%, same as the KPI card. */
const TEAM_LEAD_OCTOBER_SCORES = [7, 3, 3, 2, 2.5];

/**
 * Hover card for a "Performance trend" bar: PACE-20 total plus the five category scores.
 * `displayedPercent` is the bar's own value (the Team Lead view shifts it by the selected leads).
 */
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
    // Scale the monthly category series so they add up to that month's PACE-20 total.
    const raw = categories.map((category) => source[category.key][offset]);
    const factor = totalScore / raw.reduce((sum, value) => sum + value, 0);
    scores = raw.map((value, i) => Math.min(categories[i].max, Math.round(value * factor * 10) / 10));
  }
  return {
    heading: `${label} ${year}`,
    total: `PACE-20 · ${formatScore(isLatest ? scores.reduce((sum, value) => sum + value, 0) : totalScore)} / 20`,
    percent: `${Math.round(percent)}%`,
    rows: categories.map((category, i) => ({
      label: category.label,
      score: `${formatScore(scores[i])} / ${category.max}`,
      percent: `${Math.round((scores[i] / 20) * 100)}%`,
    })),
  };
}

/** HR dashboard (department view). */
function hrTrendDetail(index: number, period: PerformancePeriod): TrendTooltipDetail {
  return buildTrendDetail(HR_OVERVIEW, HR_TREND_CATEGORIES, HR_OCTOBER_SCORES, index, period);
}

/** HR dashboard, Team Lead tab. */
function teamLeadTrendDetail(index: number, period: PerformancePeriod, displayedPercent: number): TrendTooltipDetail {
  return buildTrendDetail(TEAM_LEAD_OVERVIEW, TEAM_LEAD_TREND_CATEGORIES, TEAM_LEAD_OCTOBER_SCORES, index, period, displayedPercent);
}

function getPeriodSeries(values: number[], period: PerformancePeriod) {
  return values.slice(-Number(period));
}

function HrDashboardContent({ period }: { period: PerformancePeriod }) {
  const months = getPeriodMonths(period);
  const series = (values: number[]) => getPeriodSeries(values, period);
  return (
    <div className="performance-dashboard__executive-view">
      <section className="performance-dashboard__executive-kpis" aria-label="HR performance summary">
        <ExecutiveKpi title={<>Performance<br />percentage</>} value="88%" note="PACE-20 · 17.5 / 20" icon={<BarChartSquareIcon />} />
        <ExecutiveKpi title={<>Department average<br />PACE-20</>} value="80%" icon={<TrendLineIcon />} />
        <ExecutiveKpi title={<>Attendance<br />percentage</>} value="94%" note={`For last ${period} months`} icon={<CalendarIcon />} />
      </section>
      <div className="performance-dashboard__executive-main-grid">
        <ScoreMetricCard title="Performance trend" subtitle={`Monthly manager PACE-20 percentage, ${performanceDateRange(period)}.`} values={series(HR_OVERVIEW.trend)} months={months} max={100} suffix="%" kind="bar" axisTicks={5} wide trendDetail={(index) => hrTrendDetail(index, period)} />
        <RadarBreakdownCard />
      </div>
      <section className="performance-dashboard__executive-chart-grid" aria-label="Department performance metrics">
        <ScoreMetricCard title="Department Employee Performance" subtitle="Line · out of 8 (axis starts at 4)" values={series(HR_OVERVIEW.employeePerformance)} months={months} max={8} min={4} kind="line" averageSuffix="/ 8" />
        <ScoreMetricCard title="Department Productivity" subtitle="Bar · out of 4 (axis starts at 0)" values={series(HR_OVERVIEW.productivity)} months={months} max={4} kind="bar" averageSuffix="/ 4" />
        <ScoreMetricCard title="Team Leader Accountability" subtitle="Lollipop · out of 3 (axis starts at 1.5)" values={series(HR_OVERVIEW.accountability)} months={months} max={3} min={1.5} kind="lollipop" averageSuffix="/ 3" />
        <ScoreMetricCard title="Quality & Operational Efficiency" subtitle="Area · out of 3 (axis starts at 1.5)" values={series(HR_OVERVIEW.quality)} months={months} max={3} min={1.5} kind="area" averageSuffix="/ 3" />
        <LeadershipDonut value={series(HR_OVERVIEW.leadership).at(-1) ?? 1.7} average={series(HR_OVERVIEW.leadership)} />
        <TeamLeadersCard />
      </section>
      <FeedbackSummary />
    </div>
  );
}

function TeamLeadDashboardContent({ period, selectedLeads }: { period: PerformancePeriod; selectedLeads: string[] }) {
  const months = getPeriodMonths(period);
  const selectedAverageOffset = selectedLeads.reduce((sum, name) =>
    sum + ({ "Alex Martin": 0.1, "Priya Raman": 0.3, "Karthik S": -0.3, "Divya Menon": -0.1 }[name] ?? 0), 0) / selectedLeads.length;
  const series = (values: number[]) => getPeriodSeries(values, period).map((value) => Number(Math.max(0, value + selectedAverageOffset).toFixed(1)));
  return (
    <div className="performance-dashboard__executive-view">
      <section className="performance-dashboard__executive-kpis" aria-label="Team lead performance summary">
        <ExecutiveKpi title={<>Performance<br />percentage</>} value="88%" note="PACE-20 · 17.5 / 20" icon={<BarChartSquareIcon />} />
        <ExecutiveKpi title={<>Productivity<br />percentage</>} value="80%" note="From Production / Delivery · 4 / 5" icon={<TrendLineIcon />} />
        <ExecutiveKpi title={<>Attendance<br />percentage</>} value="94%" note={`For last ${period} months`} icon={<CalendarIcon />} />
      </section>
      <div className="performance-dashboard__executive-main-grid is-team-lead">
        <ScoreMetricCard title="Performance trend" subtitle={`Monthly leadership PACE-20 percentage, ${performanceDateRange(period)}.`} values={series(TEAM_LEAD_OVERVIEW.trend)} months={months} max={100} suffix="%" kind="bar" axisTicks={5} wide trendDetail={(index) => teamLeadTrendDetail(index, period, series(TEAM_LEAD_OVERVIEW.trend)[index])} />
        <ScoreBreakdownList />
      </div>
      <section className="performance-dashboard__executive-chart-grid" aria-label="Team performance metrics">
        <ScoreMetricCard title="Team Employee Performance" subtitle="Line · out of 8 (axis starts at 4)" values={series(TEAM_LEAD_OVERVIEW.employeePerformance)} months={months} max={8} min={4} kind="line" averageSuffix="/ 8" />
        <ScoreMetricCard title="Team Productivity" subtitle="Bar · out of 4 (axis starts at 0)" values={series(TEAM_LEAD_OVERVIEW.productivity)} months={months} max={4} kind="bar" averageSuffix="/ 4" />
        <ScoreMetricCard title="Team Quality" subtitle="Lollipop · out of 3 (axis starts at 1.5)" values={series(TEAM_LEAD_OVERVIEW.quality)} months={months} max={3} min={1.5} kind="lollipop" averageSuffix="/ 3" />
        <LeadershipDonut title="Team Attendance & Discipline" value={1.6} average={[1.4, 1.5, 1.7, 1.4, 1.5, 1.6]} />
        <ScoreMetricCard title="Team Management & Development" subtitle="Area · out of 3 (axis starts at 1.5)" values={series(TEAM_LEAD_OVERVIEW.leadership)} months={months} max={3} min={1.5} kind="area" averageSuffix="/ 3" />
        <TeamSnapshotCard />
      </section>
    </div>
  );
}

function PerformanceSelectionEmpty({ label }: { label: string }) {
  return <div className="performance-dashboard__selection-empty card"><strong>No {label} selected</strong><span>Open the selector and choose at least one {label.slice(0, -1)} to see the dashboard.</span></div>;
}

const RESOURCE_OFFSETS: Record<string, number> = {
  "Maya Chen": 0.1,
  "John Doe": -0.1,
  "Ravi Kumar": 0.2,
  "Neha Paul": -0.2,
  "Sana Iqbal": 0.35,
};

type ContributionDetail = {
  title: string;
  subtitle: string;
  total: string;
  delta?: { text: string; tone: "up" | "down" | "flat" };
  rows: { name: string; label: string; ratio: number; isTop: boolean }[];
};

/**
 * Employee Dashboard hover: how each selected employee contributes to the chart's average for a month.
 * Sample data: each person's value is the month's average shifted by their usual offset plus a small
 * steady variation, balanced so the selected employees average out to the plotted value.
 */
function buildContribution({
  title,
  subtitle,
  seed,
  values,
  months,
  index,
  max,
  percent = false,
  names,
}: {
  title: string;
  subtitle: string;
  seed: string;
  values: number[];
  months: PerformanceMonth[];
  index: number;
  max: number;
  percent?: boolean;
  names: string[];
}): ContributionDetail {
  const average = values[index];
  const scale = max / 5;
  const meanOffset = names.reduce((sum, name) => sum + (RESOURCE_OFFSETS[name] ?? 0), 0) / Math.max(names.length, 1);
  const jitter = names.map((name) => {
    let hash = 0;
    for (const char of `${name}|${seed}|${months[index].label}${months[index].year}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return ((hash % 1000) / 1000) * 0.6 - 0.3;
  });
  const meanJitter = jitter.reduce((sum, value) => sum + value, 0) / Math.max(jitter.length, 1);
  const scores = names.map((name, i) => {
    const deviation = ((RESOURCE_OFFSETS[name] ?? 0) - meanOffset) * 2 + (jitter[i] - meanJitter);
    const value = Math.max(0, Math.min(max, average + scale * deviation));
    return percent ? Math.round(value) : Number(value.toFixed(1));
  });
  const top = Math.max(...scores);
  const firstNames = names.map((name) => name.split(" ")[0]);
  const previous = index > 0 ? values[index - 1] : undefined;
  const change = previous === undefined ? undefined : average - previous;
  const sign = (value: number) => (value > 0 ? "+" : "");
  return {
    title,
    subtitle: `${subtitle} · ${months[index].label}`,
    total: percent ? `${Math.round(average)}%` : `${Number(average.toFixed(1))} / ${max}`,
    delta:
      change === undefined
        ? undefined
        : {
            text: `${sign(change)}${percent ? `${Math.round(change)}%` : change.toFixed(1)} vs ${months[index - 1].label}`,
            tone: Math.abs(change) < 0.05 ? "flat" : change > 0 ? "up" : "down",
          },
    rows: names.map((name, i) => ({
      name: firstNames.filter((first) => first === firstNames[i]).length > 1 ? name : firstNames[i],
      label: percent ? `${scores[i]}%` : scores[i].toFixed(1),
      ratio: max ? scores[i] / max : 0,
      isTop: scores[i] === top,
    })),
  };
}

type AnchorRect = { left: number; right: number; top: number; bottom: number };

const snapshotRect = (element: Element): AnchorRect => {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
};

/**
 * Hover card for one chart point. Rendered on <body> so no transformed ancestor (e.g. a lifted chart card)
 * can shift it, and positioned after measuring its real size so it always stays inside the window:
 * beside the point when there is room, otherwise on the other side, and moved up near the bottom edge.
 */
function ContributionHover({ detail, anchor, id }: { detail: ContributionDetail; anchor: AnchorRect | null; id: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card || !anchor) return;
    const width = card.offsetWidth;
    const height = card.offsetHeight;
    const fitsRight = anchor.right + 12 + width <= window.innerWidth - 8;
    const preferredLeft = fitsRight ? anchor.right + 12 : anchor.left - 12 - width;
    setPosition({
      left: Math.max(8, Math.min(preferredLeft, window.innerWidth - width - 8)),
      top: Math.max(8, Math.min(anchor.top - 24, window.innerHeight - height - 8)),
    });
  }, [anchor, detail.title, detail.subtitle, detail.rows.length]);

  return createPortal(
    <div
      ref={cardRef}
      className="performance-dashboard__contrib"
      id={id}
      role="tooltip"
      style={{ left: `${position?.left ?? 0}px`, top: `${position?.top ?? 0}px`, visibility: position ? "visible" : "hidden" }}
    >
      <header>
        <div>
          <strong>{detail.title}</strong>
          <span>{detail.subtitle}</span>
        </div>
        <div className="performance-dashboard__contrib-total">
          <b>{detail.total}</b>
          {detail.delta && <em className={`is-${detail.delta.tone}`}>{detail.delta.text}</em>}
        </div>
      </header>
      <ul>
        {detail.rows.map((row) => (
          <li key={row.name}>
            <span>{row.name}</span>
            <i><u className={row.isTop ? "is-top" : ""} style={{ width: `${Math.round(row.ratio * 100)}%` }} /></i>
            <b>{row.label}</b>
          </li>
        ))}
      </ul>
    </div>,
    document.body,
  );
}

function adjustDashboardForResources(data: PerformanceDashboardData, selected: string[]): PerformanceDashboardData {
  const offsets = RESOURCE_OFFSETS;
  const averageOffset = selected.reduce((sum, name) => sum + (offsets[name] ?? 0), 0) / selected.length;
  return {
    ...data,
    months: data.months.map((month) => ({
      ...month,
      pacePercentage: Math.max(0, Math.min(100, Math.round(month.pacePercentage + averageOffset * 10))),
      attendance: Math.max(0, Math.min(5, Number((month.attendance + averageOffset).toFixed(1)))),
      punctuality: Math.max(0, Math.min(5, Number((month.punctuality + averageOffset).toFixed(1)))),
      delivery: Math.max(0, Math.min(5, Number((month.delivery + averageOffset).toFixed(1)))),
      quality: Math.max(0, Math.min(5, Number((month.quality + averageOffset).toFixed(1)))),
    })),
  };
}

function getPeriodMonths(period: PerformancePeriod) {
  return OVERVIEW_MONTHS_12.slice(-Number(period));
}

function performanceDateRange(period: PerformancePeriod) {
  if (period === "12") return "Nov 2025 to Oct 2026";
  if (period === "3") return "Aug to Oct 2026";
  return "May to Oct 2026";
}

function ExecutiveKpi({ title, value, note, icon }: { title: ReactNode; value: string; note?: string; icon: ReactNode }) {
  return (
    <article className="performance-dashboard__executive-kpi card">
      <span>{icon}</span>
      <div><h2>{title}</h2></div>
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
  /** Bar charts only: richer hover card (HR trend). Replaces the small value pill. */
  trendDetail?: (index: number) => TrendTooltipDetail;
}) {
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState({ left: 0, top: 0 });
  const activate = (index: number, target: Element) => {
    setActive(index);
    const wrap = wrapRef.current;
    if (!trendDetail || !wrap) return;
    // Fixed to the viewport so the card is never clipped by the chart panel.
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
  const x = (index: number) => left + (values.length <= 1 ? 0 : (index / (values.length - 1)) * (right - left));
  const y = (value: number) => bottom - ((value - min) / (max - min)) * (bottom - top);
  const points = values.map((value, index) => `${x(index)},${y(value)}`).join(" ");
  const average = values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1);
  const gradientId = `score-area-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <article className="performance-dashboard__executive-chart card">
      <header><h2>{title}</h2><p>{subtitle}</p></header>
      <div className="performance-dashboard__executive-chart-wrap" ref={wrapRef}>
        <svg viewBox={`0 0 ${width} 164`} role="group" aria-label={`${title}, average ${average.toFixed(1)}${averageSuffix ?? ""}`} onMouseLeave={() => setActive(null)}>
          {Array.from({ length: axisTicks + 1 }, (_, step) => {
            const value = min + ((max - min) * step) / axisTicks;
            const yPosition = y(value);
            return <g key={step}><line x1={left} x2={right} y1={yPosition} y2={yPosition} className="performance-dashboard__executive-gridline" /><text x="23" y={yPosition + 3} textAnchor="end" className="performance-dashboard__executive-axis">{Number(value.toFixed(1))}{suffix}</text></g>;
          })}
          {kind === "area" && <><defs><linearGradient id={gradientId} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#743de3" stopOpacity=".28" /><stop offset="1" stopColor="#743de3" stopOpacity=".02" /></linearGradient></defs><polygon points={`${left},${bottom} ${points} ${right},${bottom}`} fill={`url(#${gradientId})`} /></>}
          {kind === "bar" && values.map((value, index) => {
            const barWidth = wide ? 40 : 32;
            return <rect key={index} x={x(index) - barWidth / 2} y={y(value)} width={barWidth} height={bottom - y(value)} rx="5" className={`performance-dashboard__executive-bar${active === index ? " is-active" : ""}`} onMouseEnter={(event) => activate(index, event.currentTarget)} onFocus={(event) => activate(index, event.currentTarget)} onClick={(event) => activate(index, event.currentTarget)} tabIndex={0} role="button" aria-label={`${months[index]}: ${value}${suffix}`} aria-describedby={trendDetail && active === index ? "hr-trend-tooltip" : undefined} />;
          })}
          {(kind === "line" || kind === "area") && <polyline points={points} className="performance-dashboard__executive-line" />}
          {kind === "lollipop" && values.map((value, index) => <g key={index} role="button" tabIndex={0} aria-label={`${months[index]}: ${value}${averageSuffix ?? ""}`} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)}><line x1={x(index)} x2={x(index)} y1={y(value)} y2={bottom} className="performance-dashboard__executive-lollipop" /><circle cx={x(index)} cy={y(value)} r={active === index ? 6 : 5} className="performance-dashboard__executive-point" /></g>)}
          {(kind === "line" || kind === "area") && values.map((value, index) => <g key={index} role="button" tabIndex={0} aria-label={`${months[index]}: ${value}${averageSuffix ?? ""}`} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)}><circle cx={x(index)} cy={y(value)} r={active === index ? 6 : 4} className="performance-dashboard__executive-point" /></g>)}
          {kind === "bar" && values.map((value, index) => <text key={`label-${index}`} x={x(index)} y={y(value) - 7} textAnchor="middle" className="performance-dashboard__executive-value">{value}{suffix}</text>)}
          {months.map((month, index) => <text key={`${month}-${index}`} x={x(index)} y="153" textAnchor="middle" className="performance-dashboard__executive-axis">{month}</text>)}
          {active !== null && !(trendDetail && kind === "bar") && <g className="performance-dashboard__executive-tooltip"><rect x={Math.max(35, Math.min(x(active) - 40, 315))} y={Math.max(0, y(values[active]) - 29)} width="82" height="21" rx="6" /><text x={Math.max(76, Math.min(x(active) + 1, 356))} y={Math.max(14, y(values[active]) - 15)} textAnchor="middle">{months[active]} · {values[active]}{suffix || averageSuffix}</text></g>}
        </svg>
        {trendDetail && kind === "bar" && active !== null && (() => {
          const detail = trendDetail(active);
          return (
            <div className="performance-dashboard__trend-hover" id="hr-trend-tooltip" role="tooltip" style={{ left: `${anchor.left}px`, top: `${anchor.top}px` }}>
              <span className="performance-dashboard__trend-hover-month">{detail.heading}</span>
              <div className="performance-dashboard__trend-hover-head"><strong>{detail.total}</strong><b>{detail.percent}</b></div>
              <ul>
                {detail.rows.map((row) => (
                  <li key={row.label}><span>{row.label}</span><em>{row.score}</em><b>{row.percent}</b></li>
                ))}
              </ul>
            </div>
          );
        })()}
      </div>
      <footer>{periodRangeFromLabels(months.length)} average {average.toFixed(1)} {averageSuffix ?? suffix}</footer>
    </article>
  );
}

function periodRangeFromLabels(length: number) {
  return `${length}-month`;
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
  const radarPoints = (scale: number) => rows.map((_, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length;
    return `${centerX + Math.cos(angle) * radius * scale},${centerY + Math.sin(angle) * radius * scale}`;
  }).join(" ");
  const scorePoints = rows.map(([, value, max], index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length;
    return `${centerX + Math.cos(angle) * radius * (value / max)},${centerY + Math.sin(angle) * radius * (value / max)}`;
  }).join(" ");
  return (
    <article className="performance-dashboard__radar-card card">
      <header><h2>Oct 2026 score breakdown</h2><p>Radar · each axis shown as % of its maximum</p></header>
      <div className="performance-dashboard__radar-layout">
        <svg viewBox="0 0 280 220" role="img" aria-label="October performance category radar chart">
          {[0.25, 0.5, 0.75, 1].map((scale) => <polygon key={scale} points={radarPoints(scale)} className="performance-dashboard__radar-grid" />)}
          {rows.map((_, index) => { const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length; return <line key={index} x1={centerX} y1={centerY} x2={centerX + Math.cos(angle) * radius} y2={centerY + Math.sin(angle) * radius} className="performance-dashboard__radar-grid" />; })}
          <polygon points={scorePoints} className="performance-dashboard__radar-score" />
          {rows.map((row, index) => { const angle = -Math.PI / 2 + (index * 2 * Math.PI) / rows.length; return <circle key={row[0]} cx={centerX + Math.cos(angle) * radius * (row[1] / row[2])} cy={centerY + Math.sin(angle) * radius * (row[1] / row[2])} r="3.5" className="performance-dashboard__radar-dot" />; })}
          <text x="140" y="13" textAnchor="middle" className="performance-dashboard__radar-label">Employees</text>
          <text x="275" y="83" textAnchor="end" className="performance-dashboard__radar-label">Productivity</text>
          <text x="190" y="211" textAnchor="middle" className="performance-dashboard__radar-label">TL accountability</text>
          <text x="90" y="211" textAnchor="middle" className="performance-dashboard__radar-label">Quality</text>
          <text x="5" y="83" textAnchor="start" className="performance-dashboard__radar-label">Leadership</text>
        </svg>
        <dl>{rows.map(([label, score, max]) => <div key={label}><dt>{label === "Department Employee Performance" ? "Dept Employee Performance" : label === "Department Productivity" ? "Dept Productivity" : label}</dt><dd>{score} / {max}</dd></div>)}<div className="is-total"><dt>Total</dt><dd>16.0 / 20</dd></div></dl>
      </div>
    </article>
  );
}

function ScoreBreakdownList() {
  const rows = [["Team Employee Performance", "6.1 / 8", "38.1%"], ["Team Productivity", "3.2 / 4", "16.0%"], ["Team Quality & Errors", "2.4 / 3", "15.0%"], ["Team Attendance & Discipline", "1.6 / 2", "10.0%"], ["Team Mgmt & Development", "2.4 / 3", "15.0%"]];
  return <article className="performance-dashboard__score-list card"><header><h2>Oct 2026 team score breakdown</h2><p>Team average · maximum score by category</p></header>{rows.map(([label, score, percent]) => <div key={label}><span>{label}</span><strong>{score}</strong><b>{percent}</b></div>)}<footer>Total 15.7 / 20</footer></article>;
}

function LeadershipDonut({ title = "Leadership, Planning & Development", value, average }: { title?: string; value: number; average: number[] }) {
  const mean = average.reduce((sum, score) => sum + score, 0) / average.length;
  return <article className="performance-dashboard__executive-chart performance-dashboard__donut-card card"><header><h2>{title}</h2><p>Donut · this month's score out of 2</p></header><div className="performance-dashboard__donut" style={{ "--donut-progress": `${(value / 2) * 100}%` } as React.CSSProperties}><strong>{value.toFixed(1)}/2</strong><span>Oct 2026</span></div><footer>6-month average {mean.toFixed(1)} / 2</footer></article>;
}

function TeamLeadersCard() {
  const leaders = [["Alex Martin", "15.3", "15.7", "Good"], ["Rahul P.", "16.4", "16.9", "Excellent"], ["Sneha R.", "14.2", "14.5", "Good"]];
  return <article className="performance-dashboard__team-leaders card"><header><h2>Team Leaders under me</h2><p>Oct 2026 leadership score</p></header><table><thead><tr><th>Leader</th><th>Team avg</th><th>Score</th><th>Rating</th></tr></thead><tbody>{leaders.map(([name, avg, score, rating]) => <tr key={name}><td>{name}</td><td>{avg}</td><td>{score}</td><td>{rating}</td></tr>)}</tbody></table></article>;
}

function TeamSnapshotCard() {
  return <article className="performance-dashboard__team-snapshot card"><header><h2>Team snapshot</h2><p>Oct 2026</p></header><div><span>Employees scored</span><strong>5</strong></div><div><span>Below 60% (needs coaching)</span><strong>1</strong></div><div><span>Reviews pending</span><strong>2</strong></div><div><span>Open score disputes</span><strong>1</strong></div></article>;
}

function FeedbackSummary() {
  return (
    <section className="performance-dashboard__feedback card">
      <SectionHeading
        icon={<FeedbackIcon />}
        title="Latest feedback"
        subtitle="Review month: October 2026."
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

function PerformanceDashboardContent({
  data,
  executiveResourceView = false,
  resources,
}: {
  data: PerformanceDashboardData;
  executiveResourceView?: boolean;
  /** HR Employee Dashboard: the selected employees, shown in each chart's hover card. */
  resources?: string[];
}) {
  const months = data.months;
  const average = (values: number[]) =>
    values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  const overallAverage = average(months.map((month) => month.pacePercentage));
  const latestMonth = months[months.length - 1];
  const overallPercentage = executiveResourceView
    ? latestMonth.pacePercentage
    : Math.round(overallAverage);
  const productivityAverage = executiveResourceView
    ? latestMonth.delivery
    : average(months.map((month) => month.delivery));
  const attendanceAverage = executiveResourceView
    ? latestMonth.punctuality
    : average(months.map((month) => month.attendance));
  const productivityPercentage = Math.round((productivityAverage / 5) * 100);
  const attendancePercentage = Math.round((attendanceAverage / 5) * 100);
  const paceScore = executiveResourceView
    ? data.breakdown.reduce(
        (total, item) => total + Number(item.score.split("/")[0].trim()),
        0,
      ).toFixed(1)
    : ((overallAverage / 100) * 20).toFixed(1);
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
          <div><h2>OVERALL PERFORMANCE</h2><strong>{overallPercentage}%</strong><p>PACE-20 · {paceScore} / 20 average</p></div>
        </article>
        <article className="performance-dashboard__kpi card">
          <span className="performance-dashboard__kpi-icon"><TrendLineIcon /></span>
          <div><h2>PRODUCTIVITY</h2><strong>{productivityPercentage}%</strong><p>Production / Delivery · {productivityAverage.toFixed(1)} / 5 average</p></div>
        </article>
        <article className="performance-dashboard__kpi card">
          <span className="performance-dashboard__kpi-icon" aria-hidden="true"><CalendarIcon /></span>
          <div><h2>ATTENDANCE</h2><strong>{attendancePercentage}%</strong><p>Attendance score · {attendanceAverage.toFixed(1)} / 5 average</p></div>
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
          resources={resources}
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
          resources={resources}
        />
        <BreakdownCard
          icon={<TrendLineIcon />}
          title="Production / Delivery"
          subtitle={`Last ${data.period} months · score out of 5`}
          months={months}
          values={months.map((month) => month.delivery)}
          averageLabel="delivery"
          mode="line"
          resources={resources}
        />
        <BreakdownCard
          icon={<BarChartSquareIcon />}
          title="Quality"
          subtitle={`Last ${data.period} months · score out of 5`}
          months={months}
          values={months.map((month) => month.quality)}
          averageLabel="quality"
          mode="points"
          resources={resources}
        />
      </section>

      {!executiveResourceView && (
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
      )}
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
  resources,
}: {
  months: PerformanceMonth[];
  breakdown: PerformanceDashboardData["breakdown"];
  resources?: string[];
}) {
  const [hoverAnchor, setHoverAnchor] = useState<AnchorRect | null>(null);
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
                  if (resources) setHoverAnchor(trendHoverAnchor(event.currentTarget));
                }}
                onFocus={(event) => {
                  activeColumnRef.current = event.currentTarget;
                  setActiveTooltipMonth(month);
                  if (resources) setHoverAnchor(trendHoverAnchor(event.currentTarget));
                }}
              >
                <strong style={{ bottom: `calc(${month.pacePercentage}% + 6px)` }}>{month.pacePercentage}%</strong>
                <span className="performance-dashboard__trend-bar" style={{ height: `${month.pacePercentage}%` }} />
                <span className="performance-dashboard__trend-month">{month.label}</span>
              </button>
            );
          })}
          {activeTooltipMonth && resources && (
            <ContributionHover
              id="performance-trend-tooltip"
              anchor={hoverAnchor}
              detail={buildContribution({
                title: "Performance Trend",
                subtitle: "Average PACE-20 percentage",
                seed: "trend",
                values: months.map((item) => item.pacePercentage),
                months,
                index: months.findIndex((item) => item.label === activeTooltipMonth.label && item.year === activeTooltipMonth.year),
                max: 100,
                percent: true,
                names: resources,
              })}
            />
          )}
          {activeTooltipMonth && !resources && (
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

function trendHoverAnchor(column: HTMLElement): AnchorRect {
  return snapshotRect(column.querySelector<HTMLElement>(".performance-dashboard__trend-bar") ?? column);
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
  resources,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  months: PerformanceMonth[];
  values: number[];
  lineValues?: number[];
  averageLabel: string;
  mode: "bars-and-line" | "line" | "points";
  /** HR Employee Dashboard: show each selected employee's contribution in the hover card. */
  resources?: string[];
}) {
  const [hoverAnchor, setHoverAnchor] = useState<AnchorRect | null>(null);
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
    element?: Element,
  ) => {
    setActivePoint({ index, series });
    if (resources && element) {
      setHoverAnchor(snapshotRect(element));
    }
  };
  const seriesLabel = (series: NonNullable<typeof activePoint>["series"]) =>
    series === "punctuality" ? "punctuality" : series === "attendance" ? "attendance" : series === "delivery" ? "delivery" : "quality";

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
                onMouseEnter={(event) => showTooltipFor(index, "attendance", event.currentTarget)}
                onFocus={(event) => showTooltipFor(index, "attendance", event.currentTarget)}
                onClick={(event) => showTooltipFor(index, "attendance", event.currentTarget)}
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
                onMouseEnter={(event) => showTooltipFor(index, series, event.currentTarget)}
                onFocus={(event) => showTooltipFor(index, series, event.currentTarget)}
                onClick={(event) => showTooltipFor(index, series, event.currentTarget)}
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
              onMouseEnter={(event) => showTooltipFor(index, "quality", event.currentTarget)}
              onFocus={(event) => showTooltipFor(index, "quality", event.currentTarget)}
              onClick={(event) => showTooltipFor(index, "quality", event.currentTarget)}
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
        {activePoint && activeMonth && resources && (
          <ContributionHover
            id={tooltipId}
            anchor={hoverAnchor}
            detail={buildContribution({
              title,
              subtitle: `Average ${seriesLabel(activePoint.series)} score`,
              seed: activePoint.series,
              values: activePoint.series === "punctuality" ? lineValues ?? values : values,
              months,
              index: activePoint.index,
              max: 5,
              names: resources,
            })}
          />
        )}
        {activePoint && activeMonth && !resources && (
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

/** Team grid wording: a finished review reads "Approved", a rejected one "Declined". */
function teamGridStatusLabel(status: FeedbackReviewStatus): string {
  if (status === "Completed") return "Approved";
  if (status === "Rejected") return "Declined";
  return status;
}

/**
 * Team grid review flow: HR can only act once the Team Lead has approved.
 * TL approved -> HR is Pending (or Approved once HR has submitted); anything else -> HR "Not sent".
 */
function enforceTeamReviewFlow(record: PerformanceFeedbackRecord): PerformanceFeedbackRecord {
  if (record.teamLead.status !== "Completed") {
    return record.hr.status === "Not sent" ? record : { ...record, hr: { status: "Not sent" } };
  }
  if (record.hr.status === "Completed" || record.hr.status === "Pending") return record;
  return { ...record, hr: { status: "Pending" } };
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
  | "employee"
  | "overall"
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
    case "employee":
      return row.employeeName;
    case "overall":
      return prioritySortValue(getOverallReviewStatus(row), FEEDBACK_STATUS_ORDER);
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
  const user = useAppSelector((state) => state.auth.session.user);
  const isHrExecutive = hasHrWorkspace(user.role);
  const [activeGrid, setActiveGrid] = useState<"team" | "feedback">(
    "feedback",
  );
  const isHrTeamGrid = isHrExecutive && activeGrid === "team";
  const isHrFeedbackGrid = isHrExecutive && activeGrid === "feedback";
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
  const teamMembers = [
    ["Priya Nair", "ZeAI115"],
    ["Alex Johnson", "ZeAI005"],
    ["Maya Chen", "ZeAI002"],
    ["Sofia Williams", "ZeAI006"],
    ["Ravi Patel", "ZeAI007"],
    ["Martin Marques", "ZeAI008"],
  ] as const;
  const reviewMonths = [
    "October 2026", "September 2026", "August 2026", "July 2026",
    "June 2026", "May 2026", "April 2026", "March 2026",
    "February 2026", "January 2026", "December 2025", "November 2025",
  ];
  const [hrSubmissions, setHrSubmissions] = useState<
    Record<string, PerformanceFeedbackDetails>
  >({});
  const baseRecords = isHrExecutive && activeGrid === "team"
    ? PERFORMANCE_FEEDBACK_RECORDS.slice(0, reviewMonths.length).map((record, index) => ({
        ...record,
        employeeName: teamMembers[index % teamMembers.length][0],
        employeeId: teamMembers[index % teamMembers.length][1],
        month: reviewMonths[index],
        // A team lead has no Team Lead review of their own, so it always shows as approved.
        ...(HR_TEAM_LEAD_IDS.includes(teamMembers[index % teamMembers.length][1])
          ? {
              teamLead: {
                status: "Completed" as const,
                feedback: { reviewer: "Not applicable", score: "-", description: "Team lead review is not required for team leads." },
              },
            }
          : {}),
      }))
    : PERFORMANCE_FEEDBACK_RECORDS;
  const sourceRecords: PerformanceFeedbackRecord[] = isHrTeamGrid
    ? baseRecords.map((rawRecord) => {
        const record = enforceTeamReviewFlow(rawRecord);
        const submitted = hrSubmissions[`${record.employeeId}-${record.month}`];
        return submitted && record.hr.status === "Pending"
          ? applyHrSubmission(record, submitted)
          : record;
      })
    : baseRecords;
  const teamTotal = sourceRecords.length;
  const teamCompleted = sourceRecords.filter((r) => r.hr.status === "Completed").length;
  const teamPending = sourceRecords.filter((r) => r.hr.status === "Pending").length;
  const filtered = useMemo(
    () =>
      sourceRecords.filter(
        (row) => {
          const monthOrdinal = getMonthOrdinal(row.month);
          const startMonthOrdinal = startDateFilter
            ? getMonthOrdinal(startDateFilter)
            : null;
          const endMonthOrdinal = endDateFilter
            ? getMonthOrdinal(endDateFilter)
            : null;
          return (
            (isHrExecutive && activeGrid === "team"
              ? `${row.employeeName} ${row.employeeId} ${row.month}`
              : row.month).toLowerCase().includes(search.toLowerCase()) &&
            (tlFilter === "all" || row.teamLead.status === tlFilter) &&
            (hrFilter === "all" || (isHrExecutive && activeGrid === "feedback" ? getOverallReviewStatus(row) : row.hr.status) === hrFilter) &&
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
    [activeGrid, endDateFilter, hrFilter, isHrExecutive, search, sourceRecords, startDateFilter, tlFilter],
  );
  function submitHrFeedback(details: PerformanceFeedbackDetails) {
    if (!selected) return;
    setHrSubmissions((current) => ({
      ...current,
      [`${selected.employeeId}-${selected.month}`]: details,
    }));
    setSelected(null);
  }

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
        sort?.key === "employee" ? compareTextValues : compareNumberValues,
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
          <p>{isHrExecutive ? "My historical monthly feedback reviews" : "Employee Performance Reviews & Monthly Feedback"}</p>
        </div>
      </header>

      {isHrTeamGrid && (
        <div className="hr-stat-grid">
          <article className="hr-stat-card">
            <span className="hr-stat-card__icon"><BarChartSquareIcon /></span>
            <div><h2>Total Performance Reviews</h2><small>No of Feedback Reviews</small></div>
            <strong>{teamTotal}</strong>
          </article>
          <article className="hr-stat-card">
            <span className="hr-stat-card__icon hr-stat-card__icon--green"><TrendLineIcon /></span>
            <div><h2>Completed Feedback</h2><small>No of HR Feedback Completed</small></div>
            <strong>{teamCompleted}</strong>
          </article>
          <article className="hr-stat-card">
            <span className="hr-stat-card__icon hr-stat-card__icon--amber"><CalendarIcon /></span>
            <div><h2>Pending Feedback</h2><small>No of HR Feedback Pending</small></div>
            <strong>{teamPending}</strong>
          </article>
        </div>
      )}

      <section className={`performance-grid-card card${isHrExecutive ? " performance-grid-card--hr" : ""}${isHrTeamGrid ? " performance-grid-card--team performance-grid-card--inset" : ""}`}>
        <div className="performance-grid-card__head">
          <div>
            {isHrExecutive && (
              <nav className="performance-grid-tabs" aria-label="Performance grid view">
                <button type="button" className={activeGrid === "feedback" ? "is-active" : ""} aria-pressed={activeGrid === "feedback"} onClick={() => { setActiveGrid("feedback"); setPage(1); setSearch(""); }}>My Performance</button>
                <button type="button" className={activeGrid === "team" ? "is-active" : ""} aria-pressed={activeGrid === "team"} onClick={() => { setActiveGrid("team"); setPage(1); setSearch(""); }}>Team Performance</button>
              </nav>
            )}
            <h2>{isHrExecutive && activeGrid === "team" ? "Team Performance" : "My Feedback"}</h2>
            <p>{isHrExecutive && activeGrid === "team" ? "Team member performance reviews and monthly feedback" : "10 reviews per page · My Historical Monthly Feedback Reviews"}</p>
          </div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m13 13 4 4"/></svg>
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder={isHrExecutive && activeGrid === "team" ? "Search employee name, ID or month" : "Search by month"} />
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
                setTlFilter(isHrFeedbackGrid ? "all" : draftTlFilter);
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
              {isHrFeedbackGrid ? (
                <label>
                  <span>HR Approval</span>
                  <select
                    value={draftHrFilter}
                    onChange={(event) => setDraftHrFilter(event.target.value)}
                  >
                    <option value="all">Select</option>
                    <option value="Completed">Approved</option>
                    <option value="Pending">Pending</option>
                    <option value="Not sent">Not sent</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </label>
              ) : (
                <>
                  <label>
                    <span>TL Feedback</span>
                    <select value={draftTlFilter} onChange={(event) => setDraftTlFilter(event.target.value)}>
                      <option value="all">Select</option>
                      <option value="Completed">{isHrTeamGrid ? "Approved" : "Completed"}</option>
                      <option value="Pending">Pending</option>
                      <option value="Not sent">Not sent</option>
                      <option value="Rejected">{isHrTeamGrid ? "Declined" : "Rejected"}</option>
                    </select>
                  </label>
                  <label>
                    <span>HR Feedback</span>
                    <select value={draftHrFilter} onChange={(event) => setDraftHrFilter(event.target.value)}>
                      <option value="all">Select</option>
                      <option value="Completed">{isHrTeamGrid ? "Approved" : "Completed"}</option>
                      <option value="Pending">Pending</option>
                      <option value="Not sent">Not sent</option>
                      <option value="Rejected">{isHrTeamGrid ? "Declined" : "Rejected"}</option>
                    </select>
                  </label>
                </>
              )}
            </GridFilterPopover>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table">
            <thead>
              <tr>
                {isHrExecutive && activeGrid === "team" && renderSortHeader("Employee", "employee")}
                {renderSortHeader("Month", "month")}
                {renderSortHeader("Attendance", "attendance")}
                {renderSortHeader("PACE-20 Score", "paceScore")}
                {renderSortHeader("PACE-20 Percentage", "percentage")}
                {isHrFeedbackGrid ? renderSortHeader("HR Approval", "overall") : isHrTeamGrid ? <>{renderSortHeader("TL Feedback", "teamLead")}{renderSortHeader("HR Feedback", "hr")}</> : <>{renderSortHeader("TL Feedback", "teamLead")}{renderSortHeader("HR Feedback", "hr")}</>}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.employeeId}-${row.month}`} {...rowActivationProps(() => setSelected(row), `View ${row.month} feedback details`)}>
                  {isHrExecutive && activeGrid === "team" && <td><strong className="performance-employee-name">{row.employeeName}</strong><small className="performance-employee-id">{row.employeeId}</small></td>}
                  <td>{row.month}</td><td>{row.attendance}</td><td>{row.paceScore}</td><td>{row.percentage}</td>
                  {isHrFeedbackGrid ? (
                    <td>{(() => { const overall = getOverallReviewStatus(row); return <FeedbackStatusBadge status={overall} label={overall === "Completed" ? "Approved" : overall} />; })()}</td>
                  ) : isHrTeamGrid ? (
                    <>
                      <td><FeedbackStatusBadge status={row.teamLead.status} label={teamGridStatusLabel(row.teamLead.status)} /></td>
                      <td><FeedbackStatusBadge status={row.hr.status} label={teamGridStatusLabel(row.hr.status)} /></td>
                    </>
                  ) : (
                    <>
                      <td><FeedbackStatusBadge status={row.teamLead.status} /></td>
                      <td><FeedbackStatusBadge status={row.hr.status} /></td>
                    </>
                  )}
                  <td><button type="button" className="btn-secondary performance-view-details" onClick={(event) => { event.stopPropagation(); setSelected(row); }}>View Details</button></td>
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

      {selected &&
        (isHrFeedbackGrid ? (
          <HrMyFeedbackModal
            record={selected}
            user={user}
            onClose={() => setSelected(null)}
          />
        ) : isHrTeamGrid && HR_TEAM_LEAD_IDS.includes(selected.employeeId) ? (
          <HrTeamLeadFeedbackModal
            record={selected}
            reviewer={user}
            onClose={() => setSelected(null)}
            onSubmit={submitHrFeedback}
          />
        ) : (
          <FeedbackModal
            record={selected}
            onClose={() => setSelected(null)}
            hrEntry={
              isHrTeamGrid
                ? { reviewer: user.name, onSubmit: submitHrFeedback }
                : undefined
            }
          />
        ))}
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
  hrEntry,
}: {
  record: PerformanceFeedbackRecord;
  onClose: () => void;
  hrEntry?: {
    reviewer: string;
    onSubmit: (details: PerformanceFeedbackDetails) => void;
  };
}) {
  const [hrScore, setHrScore] = useState("");
  const [hrDescription, setHrDescription] = useState("");
  const [hrError, setHrError] = useState<string | null>(null);
  const canSubmitHr = Boolean(hrEntry) && record.hr.status === "Pending";

  function submitHrFeedback() {
    const score = Number(hrScore);
    if (hrScore.trim() === "" || !Number.isInteger(score) || score < 0 || score > 3) {
      setHrError("Enter a whole-number HR review score between 0 and 3.");
      return;
    }
    if (!hrDescription.trim()) {
      setHrError("Enter HR feedback for this employee.");
      return;
    }
    hrEntry?.onSubmit({
      reviewer: hrEntry.reviewer,
      score: `${score}/3`,
      description: hrDescription.trim(),
    });
  }
  const overallStatus = getOverallReviewStatus(record);
  const allReviewsCompleted =
    record.teamLead.status === "Completed" && record.hr.status === "Completed";
  const incompleteLabel = incompleteReviewLabel(record);

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className={`performance-feedback-modal${hrEntry ? " hr-feedback-modal" : ""}`} role="dialog" aria-modal="true" aria-labelledby="feedback-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <header>
          <div>
            <h2 id="feedback-modal-title">Employee Feedback Details</h2>
            <p>{canSubmitHr ? "Review employee performance and submit HR feedback." : "View My Performance And Feedback."}</p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            {hrEntry ? (
              <FeedbackStatusBadge status={overallStatus} />
            ) : (
              <div className="performance-feedback-modal__current-status">
                <span>Current Review Status</span>
                <FeedbackStatusBadge status={overallStatus} />
              </div>
            )}
            <button type="button" onClick={onClose} aria-label="Close">×</button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label><span>Employee Name</span><strong>{record.employeeName}</strong></label>
            <label><span>Employee ID</span><strong>{record.employeeId}</strong></label>
            <label><span>Month</span><strong>{record.month}</strong></label>
            <label><span>{hrEntry ? "Present Days" : "Working Days"}</span><strong>{record.workingDays}</strong></label>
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
                  label={canSubmitHr ? "Pending Entry" : reviewStageSummary(record.hr)}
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
          {canSubmitHr ? (
            <>
              <h3>HR Feedback Entry</h3>
              <section className="hr-feedback-entry">
                <div className="hr-feedback-entry__score">
                  <label>
                    <span>HR REVIEW SCORE</span>
                    <small>Maximum score: 3</small>
                    <input
                      type="number"
                      min={0}
                      max={3}
                      step={1}
                      inputMode="numeric"
                      placeholder="Enter score / 3"
                      value={hrScore}
                      onChange={(event) => { setHrScore(event.target.value); setHrError(null); }}
                    />
                  </label>
                  <div>
                    <span>HR REVIEW STATUS</span>
                    <FeedbackStatusBadge status="Pending" />
                  </div>
                </div>
                <label className="hr-feedback-entry__text">
                  <span>HR FEEDBACK DESCRIPTION</span>
                  <textarea
                    rows={4}
                    placeholder="Enter HR feedback for this employee..."
                    value={hrDescription}
                    onChange={(event) => { setHrDescription(event.target.value); setHrError(null); }}
                  />
                </label>
                {hrError && <p className="hr-form-error" role="alert">{hrError}</p>}
              </section>
            </>
          ) : (
            <ReviewFeedbackSection title="HR Feedback" stage={record.hr} role="HR" />
          )}
          <h3>Feedback Flow</h3>
          <FeedbackFlow teamLead={record.teamLead} hr={record.hr} />
        </div>
        {canSubmitHr && (
          <footer className="hr-modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="btn-primary" onClick={submitHrFeedback}>Submit</button>
          </footer>
        )}
      </section>
    </div>
  );
}

function AppraisalsGrid({ tabs }: { tabs?: ReactNode }) {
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
  const [sort, setSort] = useState<AppraisalSort | null>(null);
  const [selectedAppraisal, setSelectedAppraisal] = useState<AppraisalRecord | null>(null);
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
  function toggleSort(key: AppraisalSortKey) {
    setPage(1);
    setSort((current) => ({
      key,
      direction:
        current?.key === key && current.direction === "ascending"
          ? "descending"
          : "ascending",
    }));
  }

  const sorted = useMemo(
    () =>
      sortRows(
        filtered,
        sort?.direction ?? null,
        (row) => (sort ? appraisalSortValue(row, sort.key) : null),
        sort?.key === "created" ? compareNumberValues : compareTextValues,
      ),
    [filtered, sort],
  );
  const pageCount = Math.max(1, Math.ceil(sorted.length / 10));
  const rows = sorted.slice((page - 1) * 10, page * 10);
  const renderSortHeader = (label: string, key: AppraisalSortKey) => (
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
        <div><h1>Appraisal Management</h1><p>Employee Appraisals and Review Administration.</p></div>
      </header>
      <section className={`performance-grid-card card${tabs ? " performance-grid-card--inset" : ""}`}>
        <div className="performance-grid-card__head">
          <div>{tabs}<h2>My Appraisals</h2><p>10 records per page · Historical appraisal records</p></div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>
              <input
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder="Search type, appraisal, appraised by"
                aria-label="Search my appraisals"
              />
            </label>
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
                  <option value="Gray Williams">Gray Williams</option>
                </select>
              </label>
            </GridFilterPopover>
          </div>
        </div>
        <div className="performance-table-wrap">
          <table className="performance-table appraisal-table">
            <thead><tr>{renderSortHeader("Appraisal Type", "type")}{renderSortHeader("Appraisal", "appraisal")}{renderSortHeader("Appraised By", "by")}{renderSortHeader("Created At", "created")}<SortableTableHeader label="Action" sortable={false} /></tr></thead>
            <tbody>{rows.map((row) => <tr key={`${row.type}-${row.created}-${row.appraisal}`} {...rowActivationProps(() => setSelectedAppraisal(row), `View ${row.appraisal} appraisal details`)}><td>{row.type}</td><td>{row.appraisal}</td><td>{row.by}</td><td>{row.created}</td><td><button type="button" className="btn-secondary performance-view-details" onClick={() => setSelectedAppraisal(row)}>View Details</button></td></tr>)}</tbody>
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


type HrAppraisalSortKey =
  | "employeeId"
  | "employeeName"
  | "domain"
  | "period"
  | "appraiser"
  | "status";

interface HrAppraisalSort {
  key: HrAppraisalSortKey;
  direction: Exclude<SortDirection, null>;
}

function hrAppraisalStatusClass(status: HrAppraisalStatus): string {
  return `feedback-status feedback-status--${status.toLowerCase().replace(/\s+/g, "-")}`;
}

function HrAppraisalsGrid({
  tabs,
  records,
  setRecords,
}: {
  tabs?: ReactNode;
  records: HrAppraisalRecord[];
  setRecords: Dispatch<SetStateAction<HrAppraisalRecord[]>>;
}) {
  const user = useAppSelector((state) => state.auth.session.user);
  const defaultFilters = { domain: "all", period: "all", appraiser: "all", status: "all" };
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [draftFilters, setDraftFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<HrAppraisalSort | null>(null);
  const [modal, setModal] = useState<
    { mode: "create" } | { mode: "edit"; record: HrAppraisalRecord } | null
  >(null);

  const domains = useMemo(() => Array.from(new Set(records.map((r) => r.domain))).sort(), [records]);
  const appraisers = useMemo(
    () => Array.from(new Set<string>([...HR_APPRAISERS, user.name, ...records.map((r) => r.appraiser)])).sort(),
    [records, user.name],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter(
      (row) =>
        (!query ||
          `${row.employeeName} ${row.employeeId} ${row.domain}`.toLowerCase().includes(query)) &&
        (appliedFilters.domain === "all" || row.domain === appliedFilters.domain) &&
        (appliedFilters.period === "all" || row.period === appliedFilters.period) &&
        (appliedFilters.appraiser === "all" || row.appraiser === appliedFilters.appraiser) &&
        (appliedFilters.status === "all" || row.status === appliedFilters.status),
    );
  }, [appliedFilters, records, search]);

  const sorted = useMemo(
    () =>
      sortRows(
        filtered,
        sort?.direction ?? null,
        (row) => (sort ? row[sort.key] : null),
        compareTextValues,
      ),
    [filtered, sort],
  );

  const pageCount = Math.max(1, Math.ceil(sorted.length / 10));
  const currentPage = Math.min(page, pageCount);
  const rows = sorted.slice((currentPage - 1) * 10, currentPage * 10);
  const total = records.length;
  const pending = records.filter((r) => r.status === "Pending").length;
  const completed = records.filter((r) => r.status === "Completed").length;

  function toggleSort(key: HrAppraisalSortKey) {
    setPage(1);
    setSort((current) => {
      if (!current || current.key !== key) return { key, direction: "ascending" };
      if (current.direction === "ascending") return { key, direction: "descending" };
      return null;
    });
  }
  const renderSortHeader = (label: string, key: HrAppraisalSortKey) => (
    <SortableTableHeader
      label={label}
      direction={sort?.key === key ? sort.direction : null}
      onSort={() => toggleSort(key)}
    />
  );

  function saveRecord(record: HrAppraisalRecord) {
    setRecords((current) =>
      current.some((r) => r.id === record.id)
        ? current.map((r) => (r.id === record.id ? record : r))
        : [record, ...current],
    );
    setPage(1);
    setModal(null);
  }

  return (
    <div className="performance-page">
      <header className="performance-heading">
        <PageBackButton to={ROUTES.DASHBOARD} ariaLabel="Back to Dashboard" />
        <div>
          <h1>Appraisal Management</h1>
          <p>Employee Appraisals and Review Administration.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setModal({ mode: "create" })}>
          Create Appraisal
        </button>
      </header>

      <div className="hr-stat-grid hr-stat-grid--simple">
        <article className="hr-stat-card hr-stat-card--simple"><h2>Total Appraisals</h2><strong>{total}</strong><small>Illustrative sample</small></article>
        <article className="hr-stat-card hr-stat-card--simple"><h2>Pending Appraisals</h2><strong>{pending}</strong><small>Illustrative sample</small></article>
        <article className="hr-stat-card hr-stat-card--simple"><h2>Completed Appraisals</h2><strong>{completed}</strong><small>Illustrative sample</small></article>
      </div>

      <section className="performance-grid-card performance-grid-card--inset card">
        <div className="performance-grid-card__head">
          <div>
            {tabs}
            <h2>Employee Appraisal Records</h2>
            <p>10 requests per page · Historical appraisal records</p>
          </div>
          <div className="performance-grid-actions">
            <label className="performance-search">
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>
              <input
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder="Search employee, id, Domain"
                aria-label="Search appraisals"
              />
            </label>
            <GridFilterPopover
              label="Appraisals"
              open={filterOpen}
              onOpenChange={setFilterOpen}
              onBeforeOpen={() => setDraftFilters({ ...appliedFilters })}
              onClear={() => setDraftFilters({ ...defaultFilters })}
              onApply={() => { setAppliedFilters({ ...draftFilters }); setPage(1); }}
            >
              <label>
                <span>Domain</span>
                <select value={draftFilters.domain} onChange={(e) => setDraftFilters({ ...draftFilters, domain: e.target.value })}>
                  <option value="all">Select</option>
                  {domains.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
              <label>
                <span>Review Period</span>
                <select value={draftFilters.period} onChange={(e) => setDraftFilters({ ...draftFilters, period: e.target.value })}>
                  <option value="all">Select</option>
                  {HR_APPRAISAL_PERIODS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </label>
              <label>
                <span>Appraiser</span>
                <select value={draftFilters.appraiser} onChange={(e) => setDraftFilters({ ...draftFilters, appraiser: e.target.value })}>
                  <option value="all">Select</option>
                  {appraisers.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select value={draftFilters.status} onChange={(e) => setDraftFilters({ ...draftFilters, status: e.target.value })}>
                  <option value="all">Select</option>
                  {HR_APPRAISAL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </GridFilterPopover>
          </div>
        </div>

        <div className="performance-table-wrap">
          <table className="performance-table hr-appraisal-table">
            <thead>
              <tr>
                {renderSortHeader("Employee ID", "employeeId")}
                {renderSortHeader("Employee Name", "employeeName")}
                {renderSortHeader("Domain", "domain")}
                {renderSortHeader("Review Period", "period")}
                {renderSortHeader("Appraiser", "appraiser")}
                {renderSortHeader("Status", "status")}
                <SortableTableHeader label="Action" sortable={false} />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={7} className="hr-appraisal-empty">No appraisals match your search or filters.</td></tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} {...rowActivationProps(() => setModal({ mode: "edit", record: row }), `View appraisal details for ${row.employeeName}`)}>
                    <td>{row.employeeId}</td>
                    <td>{row.employeeName}</td>
                    <td>{row.domain}</td>
                    <td>{row.period}</td>
                    <td>{row.appraiser}</td>
                    <td><span className={hrAppraisalStatusClass(row.status)}>{row.status}</span></td>
                    <td>
                      <button
                        type="button"
                        className="hr-appraisal-kebab"
                        aria-label={`View appraisal details for ${row.employeeName}`}
                        onClick={() => setModal({ mode: "edit", record: row })}
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="4" r="1.6" /><circle cx="10" cy="10" r="1.6" /><circle cx="10" cy="16" r="1.6" /></svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="performance-pagination">
          <span>Showing {sorted.length ? (currentPage - 1) * 10 + 1 : 0}-{Math.min(currentPage * 10, sorted.length)} of {sorted.length} appraisals</span>
          <PaginationControls page={currentPage} pageCount={pageCount} onPageChange={setPage} />
        </div>
      </section>

      {modal && (
        <HrAppraisalModal
          mode={modal.mode}
          record={modal.mode === "edit" ? modal.record : undefined}
          appraisers={appraisers}
          defaultAppraiser={user.name}
          onClose={() => setModal(null)}
          onSave={saveRecord}
        />
      )}
    </div>
  );
}

function HrAppraisalModal({
  mode,
  record,
  appraisers,
  defaultAppraiser,
  onClose,
  onSave,
}: {
  mode: "create" | "edit";
  record?: HrAppraisalRecord;
  appraisers: string[];
  defaultAppraiser: string;
  onClose: () => void;
  onSave: (record: HrAppraisalRecord) => void;
}) {
  const isCreate = mode === "create";
  const [employeeId, setEmployeeId] = useState(record?.employeeId ?? "");
  const [period, setPeriod] = useState<string>(record?.period ?? HR_APPRAISAL_PERIODS[0]);
  const [appraiser, setAppraiser] = useState(record?.appraiser ?? defaultAppraiser);
  const [status, setStatus] = useState<HrAppraisalStatus>(record?.status ?? "Pending");
  const [summary, setSummary] = useState(record?.summary ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const employee = HR_APPRAISAL_EMPLOYEES.find((e) => e.id === employeeId);

  function submit() {
    if (isCreate && !employee) {
      setError("Select an employee for this appraisal.");
      return;
    }
    if (!summary.trim()) {
      setError("Enter a review summary.");
      return;
    }
    if (isCreate && employee) {
      onSave({
        id: `APR-${Date.now()}`,
        employeeId: employee.id,
        employeeName: employee.name,
        domain: employee.domain,
        period,
        appraiser,
        status,
        summary: summary.trim(),
      });
    } else if (record) {
      onSave({ ...record, status, summary: summary.trim() });
    }
  }

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="performance-feedback-modal hr-appraisal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hr-appraisal-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <h2 id="hr-appraisal-modal-title">{isCreate ? "Create Appraisal" : "Appraisal Details"}</h2>
            <p>{isCreate ? "Add a new employee appraisal record" : "Selected employee appraisal record"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="performance-feedback-modal__body">
          <div className="performance-summary-grid">
            <label>
              <span>Employee Name</span>
              {isCreate ? (
                <select value={employeeId} onChange={(e) => { setEmployeeId(e.target.value); setError(null); }}>
                  <option value="">Select employee</option>
                  {HR_APPRAISAL_EMPLOYEES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              ) : (
                <strong>{record?.employeeName}</strong>
              )}
            </label>
            <label><span>Employee ID</span><strong>{employee?.id ?? record?.employeeId ?? "—"}</strong></label>
            <label><span>Department</span><strong>{employee?.domain ?? record?.domain ?? "—"}</strong></label>
            <label>
              <span>Review Period</span>
              {isCreate ? (
                <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                  {HR_APPRAISAL_PERIODS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              ) : (
                <strong>{record?.period}</strong>
              )}
            </label>
            <label>
              <span>Appraiser</span>
              {isCreate ? (
                <select value={appraiser} onChange={(e) => setAppraiser(e.target.value)}>
                  {appraisers.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              ) : (
                <strong>{record?.appraiser}</strong>
              )}
            </label>
            <label>
              <span>Appraisal Status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as HrAppraisalStatus)}>
                {HR_APPRAISAL_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="hr-appraisal-modal__wide">
              <span>Review Summary</span>
              <textarea
                rows={4}
                value={summary}
                placeholder="Enter a summary of the employee's review"
                onChange={(e) => { setSummary(e.target.value); setError(null); }}
              />
            </label>
          </div>
          {error && <p className="hr-form-error" role="alert">{error}</p>}
        </div>
        <footer className="hr-modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="button" className="btn-primary" onClick={submit}>{isCreate ? "Create" : "Save Changes"}</button>
        </footer>
      </section>
    </div>
  );
}


/* ---------- HR Executive feedback popups ---------- */

/** Team members who are team leads: HR scores them directly (no Team Lead review stage). */
const HR_TEAM_LEAD_IDS: string[] = ["ZeAI002"];

const HR_SCORE_CATEGORIES = [
  { key: "teamPerformance", label: "Team Employee Performance", max: 8 },
  { key: "productivity", label: "Productivity & Target Achievement", max: 4 },
  { key: "quality", label: "Quality & Error Management", max: 3 },
  { key: "attendance", label: "Attendance & Discipline", max: 2 },
  { key: "management", label: "Team Management & Employee Development", max: 3 },
] as const;
const HR_SCORE_TOTAL = 20;

/** Mock fallback until the API returns category scores: spreads a PACE-20 total across the categories. */
function splitPaceScore(total: number): Record<string, number> {
  const target = Math.min(HR_SCORE_TOTAL, Math.max(0, Math.round(total)));
  const scores = HR_SCORE_CATEGORIES.map((c) => Math.floor((target * c.max) / HR_SCORE_TOTAL));
  let rest = target - scores.reduce((sum, n) => sum + n, 0);
  for (let i = 0; rest > 0; i = (i + 1) % scores.length) {
    if (scores[i] < HR_SCORE_CATEGORIES[i].max) {
      scores[i] += 1;
      rest -= 1;
    }
  }
  return Object.fromEntries(HR_SCORE_CATEGORIES.map((c, i) => [c.key, scores[i]]));
}

function applyHrSubmission(
  record: PerformanceFeedbackRecord,
  submitted: PerformanceFeedbackDetails,
): PerformanceFeedbackRecord {
  const next: PerformanceFeedbackRecord = {
    ...record,
    hr: { status: "Completed", feedback: submitted },
  };
  if (!submitted.categoryScores) return next;
  const total = Object.values(submitted.categoryScores).reduce((sum, n) => sum + n, 0);
  return {
    ...next,
    paceScore: total,
    percentage: `${((total / HR_SCORE_TOTAL) * 100).toFixed(1)} %`,
  };
}

function HrCategoryScoreBoxes({ scores }: { scores: Record<string, number> }) {
  return (
    <>
      {HR_SCORE_CATEGORIES.map((category) => (
        <label key={category.key}>
          <span>{category.label}</span>
          <strong>{scores[category.key] ?? 0}/{category.max}</strong>
        </label>
      ))}
    </>
  );
}

/** Category scores shown on the HR Executive's own review (given by the HR Manager); maxes sum to 20. */
const HR_MY_SCORE_CATEGORIES = [
  { key: "teamPerformance", label: "Overall Department Employee Performance", max: 8 },
  { key: "productivity", label: "Department Productivity & Target Achievement", max: 4 },
  { key: "quality", label: "Manager Performance & Accountability", max: 3 },
  { key: "attendance", label: "Department Quality & Operational Efficiency", max: 3 },
  { key: "management", label: "Leadership, Planning & Employee Development", max: 2 },
] as const;

/** "My" popup: the HR Executive's own monthly review, given by the HR Manager. */
function HrMyFeedbackModal({
  record,
  user,
  onClose,
}: {
  record: PerformanceFeedbackRecord;
  user: { name: string; id: string };
  onClose: () => void;
}) {
  const completed = record.hr.status === "Completed";
  const stored = record.hr.status === "Completed" ? record.hr.feedback.categoryScores : undefined;
  // Mock fallback: spread the PACE-20 total over the categories when no per-category scores exist.
  const fallback = (() => {
    const target = Math.min(HR_SCORE_TOTAL, Math.max(0, Math.round(record.paceScore)));
    const scores = HR_MY_SCORE_CATEGORIES.map((c) => Math.floor((target * c.max) / HR_SCORE_TOTAL));
    let rest = target - scores.reduce((sum, n) => sum + n, 0);
    for (let i = 0; rest > 0; i = (i + 1) % scores.length) {
      if (scores[i] < HR_MY_SCORE_CATEGORIES[i].max) { scores[i] += 1; rest -= 1; }
    }
    return Object.fromEntries(HR_MY_SCORE_CATEGORIES.map((c, i) => [c.key, scores[i]]));
  })();
  const scores = completed ? stored ?? fallback : null;
  const pendingText = feedbackStatusLabel(record.hr.status, "Pending HR Review");
  const value = (content: ReactNode) =>
    completed ? <strong>{content}</strong> : <strong className="hr-pending-value">{pendingText}</strong>;

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="performance-feedback-modal hr-feedback-modal" role="dialog" aria-modal="true" aria-labelledby="hr-my-feedback-title" onMouseDown={(event) => event.stopPropagation()}>
        <header>
          <div>
            <h2 id="hr-my-feedback-title">HR Manager Feedback Details</h2>
            <p>View employee performance and feedback.</p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            <FeedbackStatusBadge status={record.hr.status} label={feedbackStatusLabel(record.hr.status, "Pending")} />
            <button type="button" onClick={onClose} aria-label="Close">×</button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label><span>Employee Name</span><strong>{user.name}</strong></label>
            <label><span>Employee ID</span><strong>{user.id}</strong></label>
            <label><span>Month</span><strong>{record.month}</strong></label>
            <label><span>Present Days</span><strong>{record.workingDays}</strong></label>
            {HR_MY_SCORE_CATEGORIES.map((category) => (
              <label key={category.key}>
                <span>{category.label}</span>
                {value(`${scores?.[category.key] ?? 0}/${category.max}`)}
              </label>
            ))}
            <label><span>Attendance Percentage</span><strong>{record.attendance}</strong></label>
            <label><span>PACE-20 Percentage</span>{value(record.percentage)}</label>
          </div>
          <ReviewFeedbackSection title="HR Feedback" stage={record.hr} role="HR" />
        </div>
      </section>
    </div>
  );
}

/** "Team" popup for a team lead: HR enters five category scores and a description. */
function HrTeamLeadFeedbackModal({
  record,
  reviewer,
  onClose,
  onSubmit,
}: {
  record: PerformanceFeedbackRecord;
  reviewer: { name: string; id: string };
  onClose: () => void;
  onSubmit: (details: PerformanceFeedbackDetails) => void;
}) {
  const [scores, setScores] = useState<Record<string, string>>({});
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const status = record.hr.status;
  const canSubmit = status === "Pending";
  const completed = record.hr.status === "Completed";
  const pendingText = canSubmit ? "Pending HR Entry" : feedbackStatusLabel(status, "Pending HR Entry");
  const value = (content: ReactNode) =>
    completed ? <strong>{content}</strong> : <strong className="hr-pending-value">{pendingText}</strong>;

  function submit() {
    const entered: Record<string, number> = {};
    for (const category of HR_SCORE_CATEGORIES) {
      const raw = (scores[category.key] ?? "").trim();
      const score = Number(raw);
      if (raw === "" || !Number.isInteger(score) || score < 0 || score > category.max) {
        setError(`${category.label}: enter a whole number from 0 to ${category.max}.`);
        return;
      }
      entered[category.key] = score;
    }
    if (!description.trim()) {
      setError("Enter the HR feedback description.");
      return;
    }
    const total = Object.values(entered).reduce((sum, n) => sum + n, 0);
    onSubmit({
      reviewer: reviewer.name,
      score: `${total}/${HR_SCORE_TOTAL}`,
      description: description.trim(),
      categoryScores: entered,
    });
  }

  return (
    <div className="performance-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="performance-feedback-modal hr-feedback-modal" role="dialog" aria-modal="true" aria-labelledby="hr-lead-feedback-title" onMouseDown={(event) => event.stopPropagation()}>
        <header>
          <div>
            <h2 id="hr-lead-feedback-title">Employee Feedback Details</h2>
            <p>{canSubmit ? "Review employee performance and submit HR feedback." : "View employee performance and HR feedback."}</p>
          </div>
          <div className="performance-feedback-modal__header-actions">
            <FeedbackStatusBadge status={status} label={feedbackStatusLabel(status, "Pending")} />
            <button type="button" onClick={onClose} aria-label="Close">×</button>
          </div>
        </header>
        <div className="performance-feedback-modal__body">
          <h3>Performance Summary</h3>
          <div className="performance-summary-grid">
            <label><span>Employee Name</span><strong>{record.employeeName}</strong></label>
            <label><span>Employee ID</span><strong>{record.employeeId}</strong></label>
            <label><span>Month</span><strong>{record.month}</strong></label>
            <label><span>Present Days</span><strong>{record.workingDays}</strong></label>
            <label><span>PACE-20 Percentage</span>{value(record.percentage)}</label>
            <label><span>PACE-20 Total (out of 20)</span>{value(record.paceScore)}</label>
            <label style={{ gridColumn: 2 }}><span>Attendance Percentage</span>{value(record.attendance)}</label>
          </div>

          {canSubmit ? (
            <>
              <h3>HR Feedback Entry</h3>
              <section className="hr-lead-entry">
                <div className="hr-lead-entry__by">
                  <span>Feedback by</span>
                  <strong>{reviewer.name} – {reviewer.id}</strong>
                </div>
                <div className="hr-score-grid">
                  {HR_SCORE_CATEGORIES.map((category) => (
                    <label key={category.key}>
                      <span>{category.label} <i className="hr-req" aria-hidden="true">*</i></span>
                      <input
                        type="number"
                        min={0}
                        max={category.max}
                        step={1}
                        inputMode="numeric"
                        required
                        placeholder={`Enter score / ${category.max}`}
                        value={scores[category.key] ?? ""}
                        onChange={(event) => {
                          setScores((current) => ({ ...current, [category.key]: event.target.value }));
                          setError(null);
                        }}
                      />
                    </label>
                  ))}
                </div>
                <label>
                  <span>HR Feedback Description <i className="hr-req" aria-hidden="true">*</i></span>
                  <textarea
                    rows={4}
                    required
                    placeholder="Enter feedback description..."
                    value={description}
                    onChange={(event) => { setDescription(event.target.value); setError(null); }}
                  />
                </label>
                {error && <p className="hr-form-error" role="alert">{error}</p>}
              </section>
            </>
          ) : completed && record.hr.status === "Completed" ? (
            <>
              <h3>HR Feedback</h3>
              <section className="hr-lead-entry hr-lead-entry--readonly">
                <div className="hr-lead-entry__by">
                  <span>Feedback by</span>
                  <strong>{record.hr.feedback.reviewer}</strong>
                </div>
                <div className="hr-score-grid">
                  <HrCategoryScoreBoxes scores={record.hr.feedback.categoryScores ?? splitPaceScore(record.paceScore)} />
                </div>
                <div className="hr-lead-entry__desc">
                  <span>HR Feedback Description</span>
                  <p>{record.hr.feedback.description}</p>
                </div>
              </section>
            </>
          ) : (
            <ReviewFeedbackSection title="HR Feedback" stage={record.hr} role="HR" />
          )}
        </div>
        {canSubmit && (
          <footer className="hr-modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="btn-primary" onClick={submit}>Submit</button>
          </footer>
        )}
      </section>
    </div>
  );
}


/** HR Executive appraisals: toggle between their own appraisals and their team's. */
function HrAppraisalsPage() {
  const [activeGrid, setActiveGrid] = useState<"my" | "team">("my");
  // Held here so appraisals created or edited on the team tab survive switching tabs.
  const [records, setRecords] = useState<HrAppraisalRecord[]>(HR_APPRAISAL_RECORDS);
  const tabs = (
    <nav className="performance-grid-tabs" aria-label="Appraisals grid view">
      <button type="button" className={activeGrid === "my" ? "is-active" : ""} aria-pressed={activeGrid === "my"} onClick={() => setActiveGrid("my")}>My Appraisals</button>
      <button type="button" className={activeGrid === "team" ? "is-active" : ""} aria-pressed={activeGrid === "team"} onClick={() => setActiveGrid("team")}>Team Appraisals</button>
    </nav>
  );
  return activeGrid === "my" ? (
    <AppraisalsGrid tabs={tabs} />
  ) : (
    <HrAppraisalsGrid tabs={tabs} records={records} setRecords={setRecords} />
  );
}
