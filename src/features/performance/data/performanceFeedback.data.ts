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
    month: "December 2026",
    attendance: "95.0 %",
    paceScore: 13,
    percentage: "65 %",
    workingDays: "22/23",
    attendancePunctuality: "4.5/5",
    productionDelivery: "4/5",
    quality: "4.5/5",
    teamLeadStatus: "Pending",
    hrStatus: "Pending",
  },
  {
    month: "November 2026",
    attendance: "94.6 %",
    paceScore: 17.5,
    percentage: "87.5 %",
    workingDays: "29/30",
    attendancePunctuality: "4.5/5",
    productionDelivery: "4/5",
    quality: "4.5/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Alex Martin",
      score: "2/2",
      description:
        "Consistently delivered sprint commitments on time and took ownership of the design handoff.",
    },
    hrFeedback: {
      reviewer: "Meera Nair",
      score: "2.5/3",
      description:
        "Good attendance and professional conduct. Plan leaves in advance to avoid last-minute gaps.",
    },
  },
  {
    month: "October 2026",
    attendance: "86.4 %",
    paceScore: 16,
    percentage: "80 %",
    workingDays: "19/22",
    attendancePunctuality: "4/5",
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
    attendance: "90.9 %",
    paceScore: 16,
    percentage: "80 %",
    workingDays: "20/22",
    attendancePunctuality: "4/5",
    productionDelivery: "3.5/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Maya Chen",
      score: "2/2",
      description:
        "Maintained steady sprint output and supported peer reviews across September deliverables.",
    },
    hrFeedback: {
      reviewer: "Meera Nair",
      score: "2.5/3",
      description:
        "Consistent attendance record and constructive team collaboration throughout September.",
    },
  },
  {
    month: "August 2026",
    attendance: "87.0 %",
    paceScore: 16,
    percentage: "80 %",
    workingDays: "20/23",
    attendancePunctuality: "4/5",
    productionDelivery: "3.5/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Noah Singh",
      score: "2/2",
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
    attendance: "95.7 %",
    paceScore: 17,
    percentage: "85 %",
    workingDays: "22/23",
    attendancePunctuality: "4/5",
    productionDelivery: "4/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Noah Singh",
      score: "2/2",
      description:
        "Delivered July release milestones cleanly with thorough quality checks.",
    },
    hrFeedback: {
      reviewer: "Liam Patel",
      score: "3/3",
      description:
        "Strong attendance consistency and proactive coordination with stakeholders.",
    },
  },
  {
    month: "June 2026",
    attendance: "90.9 %",
    paceScore: 16.5,
    percentage: "82.5 %",
    workingDays: "20/22",
    attendancePunctuality: "4.5/5",
    productionDelivery: "4/5",
    quality: "4.5/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Ethan Brooks",
      score: "1.5/2",
      description:
        "Completed the agreed deliverables and communicated progress clearly in June.",
    },
    hrFeedback: {
      reviewer: "Ava Morgan",
      score: "2/3",
      description:
        "Followed workplace policies and maintained reliable attendance in June.",
    },
  },
  {
    month: "May 2026",
    attendance: "95.5 %",
    paceScore: 15.5,
    percentage: "77.5 %",
    workingDays: "21/22",
    attendancePunctuality: "4/5",
    productionDelivery: "3.5/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Olivia Chen",
      score: "1.5/2",
      description:
        "Handled sprint deliverables responsibly and resolved QA feedback promptly.",
    },
    hrFeedback: {
      reviewer: "Liam Patel",
      score: "2.5/3",
      description:
        "Maintained punctual log-ins and strong workplace conduct in May.",
    },
  },
  {
    month: "April 2026",
    attendance: "95.5 %",
    paceScore: 16.5,
    percentage: "82.5 %",
    workingDays: "21/22",
    attendancePunctuality: "4.5/5",
    productionDelivery: "4/5",
    quality: "4.5/5",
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
    attendance: "90.9 %",
    paceScore: 16,
    percentage: "80 %",
    workingDays: "20/22",
    attendancePunctuality: "4/5",
    productionDelivery: "3.5/5",
    quality: "4/5",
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
    attendance: "90.0 %",
    paceScore: 15,
    percentage: "75 %",
    workingDays: "18/20",
    attendancePunctuality: "4/5",
    productionDelivery: "3/5",
    quality: "4/5",
    teamLeadStatus: "Completed",
    hrStatus: "Completed",
    teamLeadFeedback: {
      reviewer: "Maya Chen",
      score: "2/2",
      description:
        "Completed core February deliverables and assisted with documentation updates.",
    },
    hrFeedback: {
      reviewer: "Gray Williams",
      score: "2/3",
      description:
        "Consistent attendance and cooperative workplace conduct in February.",
    },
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
    index % 3 === 0 ? 94.6 : index % 2 === 0 ? 92.1 : 95.5;
  const attScore = 4 + (index % 2) * 0.5;
  const delScore = 3.5 + (index % 2) * 0.5;
  const qualScore = 4 + (index % 2) * 0.5;
  const tlScore = index % 3 === 0 ? 1.5 : 2;
  const hrScore = 2 + (index % 3) * 0.5;
  const score = attScore + delScore + qualScore + tlScore + hrScore;
  const pacePct = Number(((score / 20) * 100).toFixed(1));

  return createRecord(
    {
      month,
      attendance: `${attendanceValue} %`,
      paceScore: score,
      percentage: `${pacePct} %`,
      workingDays: `${20 + (index % 4)}/${22 + (index % 3)}`,
      attendancePunctuality: `${attScore}/5`,
      productionDelivery: `${delScore}/5`,
      quality: `${qualScore}/5`,
      teamLeadStatus: "Completed",
      hrStatus: "Completed",
      teamLeadFeedback: {
        reviewer: REVIEWERS[index % REVIEWERS.length],
        score: `${tlScore}/2`,
        description: `Team Lead feedback for ${month}: monthly goals and collaboration were reviewed.`,
      },
      hrFeedback: {
        reviewer: REVIEWERS[(index + 2) % REVIEWERS.length],
        score: `${hrScore}/3`,
        description: `HR feedback for ${month}: attendance and workplace conduct were reviewed.`,
      },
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
