import { describe, expect, it } from "vitest";
import { getPerformanceDashboard } from "@/features/performance/data/performanceDashboard.data";

describe("performance dashboard data", () => {
  it("returns the selected reporting window and reference trend values", () => {
    const threeMonths = getPerformanceDashboard("3");
    const sixMonths = getPerformanceDashboard("6");
    const twelveMonths = getPerformanceDashboard("12");

    expect(threeMonths.months.map((month) => month.label)).toEqual([
      "Aug",
      "Sep",
      "Oct",
    ]);
    expect(sixMonths.months.map((month) => month.pacePercentage)).toEqual([
      78, 83, 85, 80, 80, 88,
    ]);
    expect(twelveMonths.months).toHaveLength(12);
    expect(twelveMonths.months[0]).toMatchObject({ label: "Nov", year: 2025 });
    expect(twelveMonths.months.at(-1)).toMatchObject({ label: "Oct", year: 2026 });
  });

  it("includes the October score breakdown and completed feedback", () => {
    const dashboard = getPerformanceDashboard("6");

    expect(dashboard.breakdown.map(({ score, percentage }) => [score, percentage])).toEqual([
      ["4.5 / 5", "22.5%"],
      ["4 / 5", "20%"],
      ["4.5 / 5", "22.5%"],
      ["2 / 2", "10%"],
      ["2.5 / 3", "12.5%"],
    ]);
    expect(dashboard.latestFeedback.map(({ name, score }) => [name, score])).toEqual([
      ["Alex Martin", "2 / 2"],
      ["Meera Nair", "2.5 / 3"],
    ]);
    expect(dashboard.latestFeedback[1].comments).toContain(
      "Plan leaves in advance to avoid last-minute gaps.",
    );
  });
});
