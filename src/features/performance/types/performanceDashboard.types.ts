export type PerformancePeriod = "3" | "6" | "12";

export interface PerformanceMonth {
  label: string;
  year: number;
  pacePercentage: number;
  attendance: number;
  punctuality: number;
  delivery: number;
  quality: number;
  teamLead: number;
  hr: number;
}

export interface PerformanceScoreBreakdown {
  label: string;
  score: string;
  percentage: string;
}

export interface PerformanceFeedback {
  role: "TEAM LEAD" | "HR";
  name: string;
  score: string;
  comments: string;
}

export interface PerformanceDashboardData {
  period: PerformancePeriod;
  months: PerformanceMonth[];
  latestFeedback: PerformanceFeedback[];
  breakdown: PerformanceScoreBreakdown[];
}
