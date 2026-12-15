import type {
  PerformanceDashboardData,
  PerformanceMonth,
  PerformancePeriod,
} from "@/features/performance/types/performanceDashboard.types";

const MONTHS: PerformanceMonth[] = [
  { label: "Nov", year: 2025, pacePercentage: 72, attendance: 4, punctuality: 4.2, delivery: 3.5, quality: 4 },
  { label: "Dec", year: 2025, pacePercentage: 75, attendance: 4.5, punctuality: 4.4, delivery: 3.5, quality: 4.5 },
  { label: "Jan", year: 2026, pacePercentage: 74, attendance: 4, punctuality: 4.1, delivery: 3.5, quality: 4 },
  { label: "Feb", year: 2026, pacePercentage: 76, attendance: 4, punctuality: 4.3, delivery: 3, quality: 4 },
  { label: "Mar", year: 2026, pacePercentage: 80, attendance: 4, punctuality: 4.4, delivery: 3.5, quality: 4 },
  { label: "Apr", year: 2026, pacePercentage: 82, attendance: 4.5, punctuality: 4.6, delivery: 4, quality: 4.5 },
  { label: "May", year: 2026, pacePercentage: 78, attendance: 4, punctuality: 4.2, delivery: 3.5, quality: 4 },
  { label: "Jun", year: 2026, pacePercentage: 83, attendance: 4.5, punctuality: 4.5, delivery: 4, quality: 4.5 },
  { label: "Jul", year: 2026, pacePercentage: 85, attendance: 4, punctuality: 4.3, delivery: 4, quality: 4 },
  { label: "Aug", year: 2026, pacePercentage: 80, attendance: 4, punctuality: 4.4, delivery: 3.5, quality: 4 },
  { label: "Sep", year: 2026, pacePercentage: 80, attendance: 4, punctuality: 4.3, delivery: 3.5, quality: 4 },
  { label: "Oct", year: 2026, pacePercentage: 88, attendance: 4.5, punctuality: 4.7, delivery: 4, quality: 4.5 },
];

const LATEST_FEEDBACK: PerformanceDashboardData["latestFeedback"] = [
  {
    role: "TEAM LEAD",
    name: "Alex Martin",
    score: "2 / 2",
    comments:
      "Consistently delivered sprint commitments on time and took ownership of the design handoff.",
  },
  {
    role: "HR",
    name: "Meera Nair",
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
): PerformanceDashboardData {
  const monthCount = Number(period);

  return {
    period,
    months: MONTHS.slice(-monthCount),
    latestFeedback: LATEST_FEEDBACK,
    breakdown: PACE_BREAKDOWN,
  };
}
