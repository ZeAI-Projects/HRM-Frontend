import { describe, expect, it } from "vitest";
import {
  HOLIDAY_YEARS,
  MOCK_HOLIDAY_CALENDARS,
} from "../../src/features/holidays/services/mockHolidayData.js";

describe("holiday year options", () => {
  it("lists the current year and the previous three years in descending order", () => {
    const currentYear = new Date().getFullYear();

    expect(HOLIDAY_YEARS).toEqual([
      currentYear,
      currentYear - 1,
      currentYear - 2,
      currentYear - 3,
    ]);
  });

  it("provides calendar data for every dropdown year", () => {
    for (const year of HOLIDAY_YEARS) {
      expect(MOCK_HOLIDAY_CALENDARS[year]?.year).toBe(year);
      expect(MOCK_HOLIDAY_CALENDARS[year]?.months.length).toBeGreaterThan(0);
    }
  });
});
