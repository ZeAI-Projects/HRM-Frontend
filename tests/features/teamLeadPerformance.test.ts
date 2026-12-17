// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { teamPerformanceService } from "@/features/teamLead/services/teamPerformanceService";

const input = { attendance: 5, delivery: 4, quality: 4, teamLead: 2, description: "Good month" };

describe("team lead performance service", () => {
  beforeEach(() => window.localStorage.clear());

  it("returns reviews for assigned members only", async () => {
    const { members, reviews } = await teamPerformanceService.getTeam("Maya Chen");
    expect(members.every((member) => member.isAssignedTeamMember)).toBe(true);
    const ids = new Set(members.map((member) => member.id));
    expect(reviews.every((review) => ids.has(review.memberId))).toBe(true);
  });

  it("sends a submitted review to HR and then locks it", async () => {
    const { reviews } = await teamPerformanceService.getTeam("Maya Chen");
    const pending = reviews.find((review) => review.teamLead.status === "Pending")!;
    const saved = await teamPerformanceService.submitReview(pending.id, input, "Maya Chen");
    expect(saved.teamLead.status).toBe("Completed");
    expect(saved.hr.status).toBe("Pending");
    await expect(
      teamPerformanceService.submitReview(pending.id, input, "Maya Chen"),
    ).rejects.toThrow("already been submitted");
    await expect(
      teamPerformanceService.submitReview("someone-else-2026-10", input, "Maya Chen"),
    ).rejects.toThrow("not for a member");
  });
});
