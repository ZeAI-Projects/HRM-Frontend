// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import {
  TEAM_REQUESTS_STORAGE_KEY,
  teamRequestService,
} from "@/features/teamLead/services/teamRequestService";

describe("team request service", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("keeps team approvals in separate storage and starts the HR stage after TL approval", async () => {
    const [pendingLeave] = (
      await teamRequestService.getTeamRequests("leave")
    ).filter((request) => request.teamLeadApproval === "Pending");

    expect(pendingLeave).toBeDefined();
    const updated = await teamRequestService.updateTeamLeadApproval(
      pendingLeave.id,
      "Approved",
    );

    expect(updated).toMatchObject({
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Pending",
    });
    expect(
      window.localStorage.getItem(TEAM_REQUESTS_STORAGE_KEY),
    ).not.toBeNull();
    expect(window.localStorage.getItem("zeka_employee_requests")).toBeNull();
  });

  it("allows TL approval updates for permission requests", async () => {
    const permission = (
      await teamRequestService.getTeamRequests("permission")
    ).find((request) => request.teamLeadApproval === "Pending");
    expect(permission).toBeDefined();
    if (!permission) throw new Error("Expected a pending team permission.");
    const updated = await teamRequestService.updateTeamLeadApproval(
      permission.id,
      "Approved",
    );

    expect(updated).toMatchObject({
      status: "Approved",
      teamLeadApproval: "Approved",
      hrApproval: "Not sent",
    });
  });
});
