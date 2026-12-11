import type {
  FeedbackReviewStatus,
  PerformanceFeedbackDetails,
  PerformanceFeedbackRecord,
  PerformanceReviewStage,
} from "@/features/performance/types/performanceFeedback.types";

interface FeedbackRecordSeed {
  month: string;
  attendance: string;
  paceScore: number;
  percentage: string;
  workingDays: string;
  attendancePunctuality: string;
  productionDelivery: string;
  quality: string;
  teamLeadStatus: FeedbackReviewStatus;
  hrStatus: FeedbackReviewStatus;
  teamLeadFeedback?: PerformanceFeedbackDetails;
  hrFeedback?: PerformanceFeedbackDetails;
}

const FEEDBACK_RECORD_SEEDS: FeedbackRecordSeed[] = [
  {
    month: "November 2026",
    attendance: "94.6 %",
    paceScore: 18,
    percentage: "94.6 %",
    workingDays: "29/30",
    attendancePunctuality: "5/5",
    productionDelivery: "4/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Pending",
    teamLeadFeedback: {
      reviewer: "Maya Chen",
      score: "2/2",
      description:
        "Consistently completed assigned tasks and maintained good delivery quality throughout November.",
    },
  },
  {
    month: "October 2026",
    attendance: "74.6 %",
    paceScore: 16,
    percentage: "74.6 %",
    workingDays: "29/30",
    attendancePunctuality: "5/5",
    productionDelivery: "4/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Maya Chen",
      score: "2/2",
      description:
        "Consistently completed assigned tasks and maintained good delivery quality throughout October.",
    },
    hrFeedback: {
      reviewer: "Gray Williams",
      score: "2/3",
      description:
        "Demonstrated reliable attendance and a positive, professional approach during October.",
    },
  },
  {
    month: "September 2026",
    attendance: "92.1 %",
    paceScore: 17,
    percentage: "92.1 %",
    workingDays: "21/22",
    attendancePunctuality: "4/5",
    productionDelivery: "3.5/5",
    quality: "4/5",
    teamLeadStatus: "Pending",
    hrStatus: "Not sent",
  },
  {
    month: "August 2026",
    attendance: "84.6 %",
    paceScore: 18,
    percentage: "84.6 %",
    workingDays: "22/23",
    attendancePunctuality: "4.5/5",
    productionDelivery: "4/5",
    quality: "4.5/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Noah Singh",
      score: "1.5/2",
      description:
        "Met the main monthly objectives and collaborated effectively with the team.",
    },
    hrFeedback: {
      reviewer: "Ava Morgan",
      score: "2.5/3",
      description:
        "Maintained consistent attendance and followed the required workplace practices.",
    },
  },
  {
    month: "July 2026",
    attendance: "98.6 %",
    paceScore: 19,
    percentage: "98.6 %",
    workingDays: "23/23",
    attendancePunctuality: "5/5",
    productionDelivery: "4.5/5",
    quality: "4/5",
    teamLeadStatus: "Pending",
    hrStatus: "Not sent",
  },
  {
    month: "June 2026",
    attendance: "80.6 %",
    paceScore: 18,
    percentage: "80.6 %",
    workingDays: "20/22",
    attendancePunctuality: "4/5",
    productionDelivery: "4/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Pending",
    teamLeadFeedback: {
      reviewer: "Ethan Brooks",
      score: "1.5/2",
      description:
        "Completed the agreed deliverables and communicated progress clearly in June.",
    },
  },
  {
    month: "May 2026",
    attendance: "98.6 %",
    paceScore: 19,
    percentage: "98.6 %",
    workingDays: "22/22",
    attendancePunctuality: "5/5",
    productionDelivery: "4.5/5",
    quality: "4/5",
    teamLeadStatus: "Pending",
    hrStatus: "Not sent",
  },
  {
    month: "April 2026",
    attendance: "94.6 %",
    paceScore: 17,
    percentage: "94.6 %",
    workingDays: "21/22",
    attendancePunctuality: "4.5/5",
    productionDelivery: "3.5/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Olivia Chen",
      score: "1.5/2",
      description:
        "Delivered the planned work and showed steady improvement in April.",
    },
    hrFeedback: {
      reviewer: "Liam Patel",
      score: "2/3",
      description:
        "Followed team processes and maintained constructive workplace communication.",
    },
  },
  {
    month: "March 2026",
    attendance: "94.6 %",
    paceScore: 19,
    percentage: "94.6 %",
    workingDays: "22/22",
    attendancePunctuality: "5/5",
    productionDelivery: "4.5/5",
    quality: "4.5/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Noah Singh",
      score: "2/2",
      description:
        "Achieved the monthly delivery goals and supported shared team priorities.",
    },
    hrFeedback: {
      reviewer: "Ava Morgan",
      score: "2.5/3",
      description:
        "Demonstrated dependable attendance and a respectful, collaborative approach.",
    },
  },
  {
    month: "February 2026",
    attendance: "94.6 %",
    paceScore: 16,
    percentage: "94.6 %",
    workingDays: "20/20",
    attendancePunctuality: "4/5",
    productionDelivery: "3.5/5",
    quality: "4/5",
    teamLeadStatus: "Pending",
    hrStatus: "Not sent",
  },
];

const REVIEWERS = [
  "Maya Chen",
  "Noah Singh",
  "Ava Morgan",
  "Ethan Brooks",
  "Olivia Chen",
  "Liam Patel",
];

function createStage(
  status: FeedbackReviewStatus,
  feedback: PerformanceFeedbackDetails,
): PerformanceReviewStage {
  return status === "Completed" ? { status, feedback } : { status };
}

function createRecord(
  seed: FeedbackRecordSeed,
  index: number,
): PerformanceFeedbackRecord {
  const defaultFeedback = (role: "Team Lead" | "HR"): PerformanceFeedbackDetails => ({
    reviewer: REVIEWERS[(index + (role === "HR" ? 2 : 0)) % REVIEWERS.length],
    score: role === "HR" ? `${1 + (index % 3) * 0.5}/3` : `${1 + (index % 3) * 0.5}/2`,
    description: `${role} feedback for ${seed.month}: monthly goals and collaboration were reviewed.`,
  });

  return {
    month: seed.month,
    employeeName: "John Doe",
    employeeId: "ZeAI001",
    workingDays: seed.workingDays,
    attendance: seed.attendance,
    attendancePunctuality: seed.attendancePunctuality,
    productionDelivery: seed.productionDelivery,
    quality: seed.quality,
    paceScore: seed.paceScore,
    percentage: seed.percentage,
    teamLead: createStage(
      seed.teamLeadStatus,
      seed.teamLeadFeedback ?? defaultFeedback("Team Lead"),
    ),
    hr: createStage(seed.hrStatus, seed.hrFeedback ?? defaultFeedback("HR")),
  };
}

const BASE_RECORDS = FEEDBACK_RECORD_SEEDS.map(createRecord);

function createAdditionalRecord(index: number): PerformanceFeedbackRecord {
  const month = `Review ${index} 2026`;
  const attendanceValue =
    index % 3 === 0 ? 94.6 : index % 2 === 0 ? 92.1 : 98.6;
  const teamLeadStatus: FeedbackReviewStatus =
    index % 3 === 0 ? "Pending" : "Completed";
  const hrStatus: FeedbackReviewStatus =
    index % 5 === 0
      ? "Not sent"
      : index % 3 === 0
        ? "Pending"
        : "Completed";
  const score = index % 4 === 0 ? 16 : index % 3 === 0 ? 17 : 18;

  return createRecord(
    {
      month,
      attendance: `${attendanceValue} %`,
      paceScore: score,
      percentage: `${attendanceValue} %`,
      workingDays: `${20 + (index % 4)}/${22 + (index % 3)}`,
      attendancePunctuality: `${3.5 + (index % 4) * 0.5}/5`,
      productionDelivery: `${3 + (index % 4) * 0.5}/5`,
      quality: `${3.5 + (index % 4) * 0.5}/5`,
      teamLeadStatus,
      hrStatus,
    },
    index,
  );
}

export const PERFORMANCE_FEEDBACK_RECORDS: PerformanceFeedbackRecord[] = [
  ...BASE_RECORDS,
  ...Array.from({ length: 80 }, (_, offset) =>
    createAdditionalRecord(offset + 11),
  ),
];
