import type {
  PerformanceDashboardData,
  PerformanceMonth,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";

const MONTH_SHORT_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTHS: PerformanceMonth[] = [
  { label: "Nov", year: 2025, pacePercentage: 72, attendance: 4, punctuality: 4.2, delivery: 3.5, quality: 4, teamLead: 1.5, hr: 1.5 },
  { label: "Dec", year: 2025, pacePercentage: 75, attendance: 4.5, punctuality: 4.4, delivery: 3.5, quality: 4.5, teamLead: 1.5, hr: 1 },
  { label: "Jan", year: 2026, pacePercentage: 74, attendance: 4, punctuality: 4.1, delivery: 3.5, quality: 4, teamLead: 1.5, hr: 1.8 },
  { label: "Feb", year: 2026, pacePercentage: 75, attendance: 4, punctuality: 4.3, delivery: 3, quality: 4, teamLead: 2, hr: 2 },
  { label: "Mar", year: 2026, pacePercentage: 80, attendance: 4, punctuality: 4.4, delivery: 3.5, quality: 4, teamLead: 2, hr: 2.5 },
  { label: "Apr", year: 2026, pacePercentage: 83, attendance: 4.5, punctuality: 4.6, delivery: 4, quality: 4.5, teamLead: 1.5, hr: 2 },
  { label: "May", year: 2026, pacePercentage: 78, attendance: 4, punctuality: 4.2, delivery: 3.5, quality: 4, teamLead: 1.5, hr: 2.5 },
  { label: "Jun", year: 2026, pacePercentage: 83, attendance: 4.5, punctuality: 4.5, delivery: 4, quality: 4.5, teamLead: 1.5, hr: 2 },
  { label: "Jul", year: 2026, pacePercentage: 85, attendance: 4, punctuality: 4.3, delivery: 4, quality: 4, teamLead: 2, hr: 3 },
  { label: "Aug", year: 2026, pacePercentage: 80, attendance: 4, punctuality: 4.4, delivery: 3.5, quality: 4, teamLead: 2, hr: 2.5 },
  { label: "Sep", year: 2026, pacePercentage: 80, attendance: 4, punctuality: 4.3, delivery: 3.5, quality: 4, teamLead: 2, hr: 2.5 },
  { label: "Oct", year: 2026, pacePercentage: 80, attendance: 4, punctuality: 4.2, delivery: 4, quality: 4, teamLead: 2, hr: 2 },
  { label: "Nov", year: 2026, pacePercentage: 88, attendance: 4.5, punctuality: 4.7, delivery: 4, quality: 4.5, teamLead: 2, hr: 2.5 },
  { label: "Dec", year: 2026, pacePercentage: 65, attendance: 4.5, punctuality: 4.7, delivery: 4, quality: 4.5, teamLead: 0, hr: 0 },
];

function monthOrdinal(month: Pick<PerformanceMonth, "label" | "year">): number {
  const index = MONTH_SHORT_LABELS.indexOf(
    month.label as (typeof MONTH_SHORT_LABELS)[number],
  );
  return month.year * 12 + Math.max(0, index);
}

function getMonthsThroughCurrent(referenceDate = new Date()): PerformanceMonth[] {
  const targetOrdinal =
    referenceDate.getFullYear() * 12 + referenceDate.getMonth();
  const seededThroughCurrent = MONTHS.filter(
    (entry) => monthOrdinal(entry) <= targetOrdinal,
  );
  if (seededThroughCurrent.length > 0) {
    const result = [...seededThroughCurrent];
    let lastOrdinal = monthOrdinal(result[result.length - 1]);
    while (lastOrdinal < targetOrdinal) {
      lastOrdinal += 1;
      const year = Math.floor(lastOrdinal / 12);
      const label = MONTH_SHORT_LABELS[lastOrdinal % 12];
      const template = MONTHS[lastOrdinal % MONTHS.length];
      result.push({ ...template, label, year });
    }
    return result;
  }

  return MONTHS.slice();
}

const LATEST_FEEDBACK: PerformanceDashboardData["latestFeedback"] = [
  {
    role: "TEAM LEAD",
    name: "Maya Chen",
    score: "2 / 2",
    comments:
      "Consistently delivered sprint commitments on time and took ownership of the design handoff.",
  },
  {
    role: "HR",
    name: "Gray Williams",
    score: "2.5 / 3",
    comments:
      "Good attendance and professional conduct. Plan leaves in advance to avoid last-minute gaps.",
  },
];

const PACE_BREAKDOWN: PerformanceDashboardData["breakdown"] = [
  { label: "Attendance & Punctuality", score: "4.5 / 5", percentage: "22.5%" },
  { label: "Production / Delivery", score: "4 / 5", percentage: "20%" },
  { label: "Quality", score: "4.5 / 5", percentage: "22.5%" },
  { label: "Team Lead Review", score: "2 / 2", percentage: "10%" },
  { label: "HR Review", score: "2.5 / 3", percentage: "12.5%" },
];

export function getPerformanceDashboard(
  period: PerformancePeriod,
  referenceDate = new Date(),
): PerformanceDashboardData {
  const monthCount = Number(period);
  const availableMonths = getMonthsThroughCurrent(referenceDate);

  return {
    period,
    months: availableMonths.slice(-monthCount),
    latestFeedback: LATEST_FEEDBACK,
    breakdown: PACE_BREAKDOWN,
  };
}
