import { describe, expect, it } from "vitest";
import type { RequestDraft } from "@/features/requests/types/request.types";
import {
  getMinimumRequestDate,
  getRequestValidationError,
  getRequestValidationErrors,
} from "@/features/requests/validation/requestValidation";
import { PERMISSION_SUMMARY } from "@/features/requests/mockData";
import { filterPermissionRequests } from "@/features/requests/permissionGridUtils";
import type { EmployeeRequest } from "@/features/requests/types/request.types";

function addDays(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day + days);
  const monthText = String(date.getMonth() + 1).padStart(2, "0");
  const dayText = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${monthText}-${dayText}`;
}

const validDraft: RequestDraft = {
  kind: "wfh",
  title: "Work from home",
  description: "Internet installation at home",
  projectName: "Project Phoenix",
  startDate: getMinimumRequestDate("wfh"),
  endDate: getMinimumRequestDate("wfh"),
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
        startDate: addDays(validDraft.startDate, 1),
        endDate: validDraft.startDate,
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

  it("validates a leave contact number and enforces the half-day date rule", () => {
    const leaveDraft: RequestDraft = {
      ...validDraft,
      kind: "leave",
      title: "Family function",
      projectName: "Project Phoenix",
      leaveType: "Casual",
      startDate: validDraft.startDate,
      endDate: addDays(validDraft.startDate, 1),
      leaveDuration: "half",
    };

    expect(getRequestValidationErrors(leaveDraft)).toMatchObject({
      endDate: "A half-day leave must start and end on the same date.",
    });

    expect(
      getRequestValidationErrors({
        ...leaveDraft,
        endDate: leaveDraft.startDate,
        contactNumber: "123",
      }),
    ).toMatchObject({
      contactNumber: "Enter a valid contact number with 7 to 15 digits.",
    });
  });

  it.each(["leave", "permission", "wfh"] as const)(
    "allows past dates for %s requests",
    (kind) => {
      const pastDate = "2020-01-10";
      const errors = getRequestValidationErrors({
        ...validDraft,
        kind,
        leaveType: kind === "leave" ? "Casual" : "",
        startDate: pastDate,
        endDate: pastDate,
        hours: kind === "permission" ? "1" : "",
        startTime: kind === "permission" ? "14:00" : "",
        endTime: kind === "permission" ? "15:00" : "",
      });

      expect(errors.startDate).toBeUndefined();
      expect(errors.endDate).toBeUndefined();
    },
  );

  it("still rejects end dates earlier than the start date", () => {
    const errors = getRequestValidationErrors({
      ...validDraft,
      kind: "wfh",
      startDate: "2020-01-11",
      endDate: "2020-01-10",
    });

    expect(errors.endDate).toBe(
      "The end date must be on or after the start date.",
    );
  });

  it("allows unchanged dates when editing an older request", () => {
    const existingDates = {
      startDate: "2025-01-10",
      endDate: "2025-01-11",
    };
    const errors = getRequestValidationErrors({
      ...validDraft,
      kind: "leave",
      leaveType: "Casual",
      ...existingDates,
    });

    expect(errors.startDate).toBeUndefined();
    expect(errors.endDate).toBeUndefined();
  });

  describe("permission request grid", () => {
    const records: EmployeeRequest[] = [
      {
        id: "permission-1",
        kind: "permission",
        title: "Personal appointment",
        description: "Attend a personal appointment",
        projectName: "HR Operations",
        startDate: "2026-07-20",
        endDate: "2026-07-20",
        contactNumber: "+91 98765 43210",
        hours: 2,
        startTime: "14:00",
        endTime: "16:00",
        employeeName: "John Doe",
        employeeId: "ZeAI001",
        managerName: "Maya Chen",
        managerId: "ZeAI002",
        requestedOn: "2026-07-10",
        status: "Pending",
        teamLeadApproval: "Pending",
        hrApproval: "Not sent",
      },
      {
        ...validDraft,
        kind: "permission",
        id: "permission-2",
        title: "Family commitment",
        description: "Attend a family commitment",
        startDate: "2026-07-18",
        endDate: "2026-07-18",
        hours: 2,
        startTime: "14:00",
        endTime: "16:00",
        employeeName: "John Doe",
        employeeId: "ZeAI001",
        managerName: "Maya Chen",
        managerId: "ZeAI002",
        requestedOn: "2026-07-10",
        status: "Approved",
        teamLeadApproval: "Approved",
        hrApproval: "Approved",
      } as EmployeeRequest,
    ];

    it("renders mock permission summary values", () => {
      expect(PERMISSION_SUMMARY.available).toBe(5);
      expect(PERMISSION_SUMMARY.used).toBe(3);
    });

    it("searches permission titles and descriptions", () => {
      expect(
        filterPermissionRequests(records, "personal", "", "", "all", "all"),
      ).toHaveLength(1);
      expect(
        filterPermissionRequests(
          records,
          "family commitment",
          "",
          "",
          "all",
          "all",
        ),
      ).toHaveLength(1);
    });

    it("combines date and approval filters", () => {
      expect(
        filterPermissionRequests(
          records,
          "",
          "2026-07-18",
          "2026-07-20",
          "Approved",
          "Approved",
        ).map((record) => record.id),
      ).toEqual(["permission-2"]);
    });
  });

  it("enforces the 500-character leave reason limit", () => {
    const errors = getRequestValidationErrors({
      ...validDraft,
      kind: "leave",
      title: "Family function",
      leaveType: "Casual",
      description: "x".repeat(501),
    });

    expect(errors.description).toBe("Keep the reason within 500 characters.");
  });

  it("rejects permission hours above the available balance", () => {
    const errors = getRequestValidationErrors({
      ...validDraft,
      kind: "permission",
      title: "Personal appointment",
      hours: "3",
      startTime: "14:00",
      endTime: "17:00",
    });

    expect(errors.hours).toBe(
      "Requested permission hours cannot exceed the 2-hour available balance.",
    );
  });
});
