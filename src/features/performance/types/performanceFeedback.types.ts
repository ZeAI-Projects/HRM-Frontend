export type FeedbackReviewStatus =
  | "Completed"
  | "Pending"
  | "Not sent"
  | "Rejected";

export interface PerformanceFeedbackDetails {
  reviewer: string;
  score: string;
  description: string;
  /** Per-category HR scores (keyed by category), when HR scores categories individually. */
  categoryScores?: Record<string, number>;
}

export type PerformanceReviewStage =
  | {
      status: "Completed";
      feedback: PerformanceFeedbackDetails;
    }
  | {
      status: Exclude<FeedbackReviewStatus, "Completed">;
    };

export interface PerformanceFeedbackRecord {
  month: string;
  employeeName: string;
  employeeId: string;
  workingDays: string;
  attendance: string;
  attendancePunctuality: string;
  productionDelivery: string;
  quality: string;
  paceScore: number;
  percentage: string;
  teamLead: PerformanceReviewStage;
  hr: PerformanceReviewStage;
  overallStatus?: FeedbackReviewStatus;
}
