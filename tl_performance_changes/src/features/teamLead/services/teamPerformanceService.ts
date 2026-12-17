/*
 * No backend contract exists yet for Team Lead performance, so this follows the
 * other TL services: local mock data plus storageService. Replace the bodies
 * with apiClient calls once endpoints are agreed. The assigned-team check here
 * is a UI safeguard only; the server must enforce it.
 */
import { getPerformanceDashboard } from "@/features/performance/data/performanceDashboard.data";
import type { PerformanceMonth } from "@/features/performance/types/performanceDashboard.types";
import type { PerformanceReviewStage } from "@/features/performance/types/performanceFeedback.types";
import { teamLeadService } from "@/features/teamLead/services/teamLeadService";
import type { TeamMemberRecord } from "@/features/teamLead/types/teamLead.types";
import { storageService } from "@/services/storage/localStorage";

const STORAGE_KEY = "zeka_tl_performance_reviews";
const HR_REVIEWER = "Gray Williams";

export interface TeamReview {
  id: string;
  memberId: string;
  memberName: string;
  month: string; // YYYY-MM
  presentDays: string;
  attendancePct: number;
  attendance: number;
  punctuality: number;
  delivery: number;
  quality: number;
  teamLead: PerformanceReviewStage;
  hr: PerformanceReviewStage;
}

export interface TeamLeadOwnReview {
  month: string;
  workingDays: string;
  attendancePct: number;
  /** out of 8, 4, 3, 2 and 3 (total 20) */
  scores: [number, number, number, number, number];
  hr: PerformanceReviewStage;
}

export interface TeamReviewInput {
  attendance: number;
  delivery: number;
  quality: number;
  teamLead: number;
  description: string;
}

export const LEADERSHIP_CRITERIA = [
  { label: "Team Employee Performance", max: 8 },
  { label: "Team Productivity & Target", max: 4 },
  { label: "Team Quality & Errors", max: 3 },
  { label: "Team Attendance & Discipline", max: 2 },
  { label: "Team Management & Development", max: 3 },
] as const;

export function scoreOf(stage: PerformanceReviewStage): number {
  return stage.status === "Completed" ? parseFloat(stage.feedback.score) : 0;
}

export function reviewTotal(review: TeamReview): number {
  return (
    review.attendance +
    review.delivery +
    review.quality +
    scoreOf(review.teamLead) +
    scoreOf(review.hr)
  );
}

const MONTH_INDEX = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function monthKey(month: PerformanceMonth): string {
  return `${month.year}-${String(MONTH_INDEX.indexOf(month.label) + 1).padStart(2, "0")}`;
}

/** Twelve completed months ending October 2026, as shown in the designs. */
function baseMonths(): PerformanceMonth[] {
  return getPerformanceDashboard("12", new Date(2026, 9, 1)).months;
}

function completed(reviewer: string, score: number, max: number): PerformanceReviewStage {
  return {
    status: "Completed",
    feedback: {
      reviewer,
      score: `${score}/${max}`,
      description:
        "Consistently completed assigned tasks and maintained good delivery quality throughout the review period.",
    },
  };
}

function seedReviews(members: TeamMemberRecord[], leadName: string): TeamReview[] {
  const months = baseMonths();
  const clamp = (value: number) => Math.min(5, Math.max(0, value));
  return members.flatMap((member, m) => {
    const offset = ((m % 3) - 1) * 0.5;
    return months.map((month, i): TeamReview => {
      const latest = i === months.length - 1;
      const previous = i === months.length - 2;
      const tlPending = latest && member.feedbackStatus === "Pending";
      const hrPending = (latest && m % 2 === 1) || (previous && m % 4 === 3);
      return {
        id: `${member.id}-${monthKey(month)}`,
        memberId: member.id,
        memberName: member.name,
        month: monthKey(month),
        presentDays: `${28 + ((m + i) % 3)}/30`,
        attendancePct: Math.min(100, 90 + ((m * 3 + i) % 10)),
        attendance: clamp(month.attendance + offset),
        punctuality: clamp(month.punctuality + offset),
        delivery: clamp(month.delivery + offset),
        quality: clamp(month.quality + offset),
        teamLead: tlPending
          ? { status: "Pending" }
          : completed(leadName, month.teamLead, 2),
        hr: tlPending
          ? { status: "Not sent" }
          : hrPending
            ? { status: "Pending" }
            : completed(HR_REVIEWER, month.hr, 3),
      };
    });
  });
}

async function assignedMembers(): Promise<TeamMemberRecord[]> {
  const directory = await teamLeadService.getDirectoryMembers();
  return directory.filter((member) => member.isAssignedTeamMember);
}

function readSubmissions(): Record<string, TeamReview> {
  return storageService.get<Record<string, TeamReview>>(STORAGE_KEY, {});
}

export const teamPerformanceService = {
  async getTeam(leadName: string) {
    const members = await assignedMembers();
    const saved = readSubmissions();
    const reviews = seedReviews(members, leadName).map(
      (review) => saved[review.id] ?? review,
    );
    return { members, reviews };
  },

  async submitReview(
    reviewId: string,
    input: TeamReviewInput,
    leadName: string,
  ): Promise<TeamReview> {
    const { reviews } = await this.getTeam(leadName);
    const review = reviews.find((item) => item.id === reviewId);
    if (!review) throw new Error("This review is not for a member of your team.");
    if (review.teamLead.status !== "Pending") {
      throw new Error("Feedback for this review has already been submitted.");
    }
    const next: TeamReview = {
      ...review,
      attendance: input.attendance,
      delivery: input.delivery,
      quality: input.quality,
      teamLead: {
        status: "Completed",
        feedback: {
          reviewer: leadName,
          score: `${input.teamLead}/2`,
          description: input.description,
        },
      },
      hr: { status: "Pending" },
    };
    storageService.set(STORAGE_KEY, { ...readSubmissions(), [reviewId]: next });
    return next;
  },

  async getOwnReviews(): Promise<TeamLeadOwnReview[]> {
    // May–Oct 2026 values total the percentages on screen 51.
    const cycle: TeamLeadOwnReview["scores"][] = [
      [6, 3, 2.5, 1.5, 2.6],
      [6.5, 3.2, 2.4, 2, 2.5],
      [6.6, 3.4, 2.5, 2, 2.5],
      [6.5, 3, 2.5, 1.5, 2.5],
      [6.5, 3.1, 2.4, 1.5, 2.5],
      [7, 3, 3, 2, 2.5],
    ];
    const history = baseMonths().map((month, i): TeamLeadOwnReview => ({
      month: monthKey(month),
      workingDays: `${28 + (i % 3)}/30`,
      attendancePct: 92 + (i % 6),
      scores: cycle[i % cycle.length],
      hr: completed(HR_REVIEWER, cycle[i % cycle.length][4], 3),
    }));
    history.push({
      month: "2026-11",
      workingDays: "29/30",
      attendancePct: 95,
      scores: [7, 3, 3, 2, 2.5],
      hr: { status: "Pending" },
    });
    return history.reverse();
  },
};
