import { describe, expect, it } from "vitest";
import { MOCK_PAYROLL_SLIPS } from "../../src/features/payroll/services/mockPayrollData.js";
import {
  filterPayrollSlips,
  paginatePayrollSlips,
} from "../../src/features/payroll/utils/payrollUtils.js";

describe("payroll list helpers", () => {
  it("searches by month and filters by payment status", () => {
    expect(
      filterPayrollSlips(MOCK_PAYROLL_SLIPS, {
        searchTerm: "october",
        startMonth: "",
        endMonth: "",
        status: "",
      }).map(({ id }) => id),
    ).toEqual(["october-2026"]);

    expect(
      filterPayrollSlips(MOCK_PAYROLL_SLIPS, {
        searchTerm: "",
        startMonth: "",
        endMonth: "",
        status: "Processing",
      }).map(({ id }) => id),
    ).toEqual(["november-2026"]);
  });

  it("filters within an inclusive month range", () => {
    expect(
      filterPayrollSlips(MOCK_PAYROLL_SLIPS, {
        searchTerm: "",
        startMonth: "January",
        endMonth: "May",
        status: "",
      }).map(({ month }) => month),
    ).toEqual(["May 2026", "April 2026", "March 2026", "February 2026"]);
  });

  it("returns only the requested page", () => {
    const slips = Array.from({ length: 23 }, (_, index) => ({
      id: `slip-${index + 1}`,
    }));

    expect(paginatePayrollSlips(slips, 2, 10)).toHaveLength(10);
    expect(paginatePayrollSlips(slips, 2, 10)[0]).toEqual({ id: "slip-11" });
    expect(paginatePayrollSlips(slips, 3, 10)).toEqual([
      { id: "slip-21" },
      { id: "slip-22" },
      { id: "slip-23" },
    ]);
  });
});
