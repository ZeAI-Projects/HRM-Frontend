import { describe, expect, it } from "vitest";
import {
  filterAnnouncements,
  MOCK_ANNOUNCEMENTS,
} from "../../src/features/announcements/services/mockAnnouncementsData.js";

describe("announcement date filtering", () => {
  it("includes announcements on both filter boundary dates", () => {
    const announcements = [
      { id: "before", date: "2026-10-31" },
      { id: "start", date: "2026-11-01" },
      { id: "inside", date: "2026-11-03" },
      { id: "end", date: "2026-11-06" },
      { id: "after", date: "2026-11-07" },
    ];

    expect(
      filterAnnouncements(announcements, {
        startDate: "2026-11-01",
        endDate: "2026-11-06",
      }).map(({ id }) => id),
    ).toEqual(["start", "inside", "end"]);
  });

  it("shows all SVG announcement mock records when the date bounds are cleared", () => {
    expect(filterAnnouncements(MOCK_ANNOUNCEMENTS, {})).toHaveLength(2);
  });
});
