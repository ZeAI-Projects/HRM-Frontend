export type FeedbackReviewStatus =
  | "Completed"
  | "Pending"
  | "Not sent"
  | "Rejected";

export interface PerformanceFeedbackDetails {
  reviewer: string;
  score: string;
  description: string;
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
