import { describe, expect, it } from "vitest";
import {
  filterPolicies,
  paginatePolicies,
} from "../../src/features/policies/services/policyListUtils.js";
import { MOCK_POLICIES } from "../../src/features/policies/services/mockPolicyData.js";

const policies = [
  {
    id: "conduct",
    title: "Employee Code of Conduct",
    description: "Workplace ethics",
    documents: [{ name: "Code_of_Conduct.pdf" }],
  },
  {
    id: "leave",
    title: "Leave Policy",
    description: "Leave entitlements",
    documents: [{ name: "Leave_Policy.pdf" }],
  },
];

describe("policy list helpers", () => {
  it("provides six policy cards for the first page", () => {
    expect(paginatePolicies(MOCK_POLICIES, 1, 6)).toHaveLength(6);
  });

  it("searches policy titles, descriptions, and document names case-insensitively", () => {
    expect(filterPolicies(policies, "  LEAVE_POLICY.PDF ")).toEqual([
      policies[1],
    ]);
    expect(filterPolicies(policies, "workplace")).toEqual([policies[0]]);
  });

  it("returns only the requested page of policies", () => {
    const records = Array.from({ length: 23 }, (_, index) => ({
      id: `policy-${index + 1}`,
    }));

    expect(paginatePolicies(records, 2, 10)).toHaveLength(10);
    expect(paginatePolicies(records, 2, 10)[0]).toEqual({ id: "policy-11" });
    expect(paginatePolicies(records, 3, 10)).toEqual([
      { id: "policy-21" },
      { id: "policy-22" },
      { id: "policy-23" },
    ]);
  });
});
