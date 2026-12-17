import { describe, expect, it } from "vitest";
import {
  MOCK_ONBOARDING_RECORDS,
  MOCK_PROBATION_RECORDS,
} from "../../src/features/recruitment/onboarding/services/mockOnboardingData.js";

describe("recruitment onboarding and probation records", () => {
  it("keeps onboarding rows separate from probation records", () => {
    expect(MOCK_ONBOARDING_RECORDS).toHaveLength(90);
    expect(MOCK_ONBOARDING_RECORDS[0]).toMatchObject({
      employeeId: "ZE-1042",
      employeeName: "Aarav Sharma",
      onboardingStatus: "Pending",
    });
    expect(MOCK_ONBOARDING_RECORDS[0]).not.toHaveProperty("status");
    expect(MOCK_ONBOARDING_RECORDS[0]).not.toHaveProperty("probationStatus");
  });

  it("uses the supplied employee records and statuses for the probation page", () => {
    expect(
      MOCK_PROBATION_RECORDS.map(
        ({ employeeId, employeeName, role, status }) => [
          employeeId,
          employeeName,
          role,
          status,
        ],
      ),
    ).toEqual([
      ["ZE-1042", "Maya Chen", "Software Engineer", "Confirmed"],
      ["ZE-1044", "Sarah Wilson", "UI/UX Designer", "Pending"],
      ["ZE-1046", "Priya Sharma", "QA Engineer", "Under Probation"],
      ["ZE-1048", "Ananya Rao", "ML Engineer", "Yet to Start"],
      ["ZE-1049", "Michael Lee", "Data Engineer", "Completed"],
      ["ZE-1050", "Kavya Nair", "Product Analyst", "Under Probation"],
      ["ZE-1051", "Daniel Thomas", "AI Engineer", "Completed"],
    ]);
  });
});
