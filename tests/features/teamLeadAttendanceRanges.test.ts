import { describe, expect, it } from "vitest";
import {
  buildTeamAttendanceRanges,
  buildTlPersonalRanges,
  INITIAL_TL_ATTENDANCE,
} from "@/features/teamLead/data/mockTeamLeadData";

describe("Team Lead attendance dashboard ranges", () => {
  const currentDate = new Date(2026, 11, 17);

  it("includes the current day in a five-day range", () => {
    const teamRange = buildTeamAttendanceRanges(currentDate)["5d"];
    const personalRange = buildTlPersonalRanges(
      INITIAL_TL_ATTENDANCE,
      currentDate,
    )["5d"];

    expect(teamRange.bars).toHaveLength(5);
    expect(teamRange.bars.at(-1)?.label).toBe("Thu 17");
    expect(personalRange.bars).toHaveLength(5);
    expect(personalRange.bars.at(-1)?.label).toBe("Thu 17");
  });

  it("includes the current month in three- and twelve-month ranges", () => {
    const teamRanges = buildTeamAttendanceRanges(currentDate);
    const personalRanges = buildTlPersonalRanges(
      INITIAL_TL_ATTENDANCE,
      currentDate,
    );

    expect(teamRanges["3m"].bars.map((bar) => bar.label)).toEqual([
      "Oct",
      "Nov",
      "Dec",
    ]);
    expect(teamRanges["3m"].label).toContain("Dec 2026");
    expect(teamRanges["12m"].bars).toHaveLength(12);
    expect(teamRanges["12m"].bars.at(-1)?.label).toBe("Dec");

    expect(personalRanges["3m"].bars.map((bar) => bar.label)).toEqual([
      "October",
      "November",
      "December",
    ]);
    expect(personalRanges["12m"].bars).toHaveLength(12);
    expect(personalRanges["12m"].bars.at(-1)?.label).toBe("Dec");
  });
});
