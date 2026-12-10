import { describe, expect, it } from "vitest";
import type { RequestDraft } from "@/features/requests/types/request.types";
import { getRequestValidationError } from "@/features/requests/validation/requestValidation";

const validDraft: RequestDraft = {
  kind: "wfh",
  title: "Work from home",
  description: "Internet installation at home",
  projectName: "Project Phoenix",
  startDate: "2026-12-10",
  endDate: "2026-12-10",
  contactNumber: "+91 98765 43210",
  leaveType: "",
  leaveDuration: "full",
  hours: "",
  startTime: "",
  endTime: "",
};

describe("request form validation", () => {
  it("accepts a complete request", () => {
    expect(getRequestValidationError(validDraft)).toBeNull();
  });

  it("rejects a date range that ends before it starts", () => {
    expect(
      getRequestValidationError({
        ...validDraft,
        startDate: "2026-12-12",
        endDate: "2026-12-10",
      }),
    ).toBe("The end date must be on or after the start date.");
  });

  it("requires a leave type and validates permission hours and times", () => {
    expect(
      getRequestValidationError({
        ...validDraft,
        kind: "leave",
      }),
    ).toBe("Select a leave type.");

    expect(
      getRequestValidationError({
        ...validDraft,
        kind: "permission",
        hours: "1",
        startTime: "14:00",
        endTime: "14:00",
      }),
    ).toBe("The end time must be after the start time.");
  });
});
