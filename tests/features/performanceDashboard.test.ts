import { describe, expect, it } from "vitest";
import { getPerformanceDashboard } from "@/features/performance/data/performanceDashboard.data";

describe("performance dashboard data", () => {
  it("returns the selected reporting window through the current month dynamically", () => {
    const decReference = new Date(2026, 11, 16);
    const threeMonths = getPerformanceDashboard("3", decReference);
    const sixMonths = getPerformanceDashboard("6", decReference);
    const twelveMonths = getPerformanceDashboard("12", decReference);

    expect(threeMonths.months.map((month) => month.label)).toEqual([
      "Oct",
      "Nov",
      "Dec",
    ]);
    expect(sixMonths.months.map((month) => month.label)).toEqual([
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ]);
    expect(sixMonths.months.map((month) => month.pacePercentage)).toEqual([
      85, 80, 80, 80, 88, 65,
    ]);
    expect(twelveMonths.months).toHaveLength(12);
    expect(twelveMonths.months[0]).toMatchObject({ label: "Jan", year: 2026 });
    expect(twelveMonths.months.at(-1)).toMatchObject({ label: "Dec", year: 2026 });

    const octReference = new Date(2026, 9, 15);
    expect(
      getPerformanceDashboard("3", octReference).months.map(
        (month) => month.label,
      ),
    ).toEqual(["Aug", "Sep", "Oct"]);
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
      ["Maya Chen", "2 / 2"],
      ["Gray Williams", "2.5 / 3"],
    ]);
    expect(dashboard.latestFeedback[1].comments).toContain(
      "Plan leaves in advance to avoid last-minute gaps.",
    );
  });
});
