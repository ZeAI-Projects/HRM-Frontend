import { describe, expect, it } from "vitest";
import dashboardReducer, {
  sendBirthdayWish,
  setBirthdayIndex,
  setHoursRange,
  setSummaryRange,
} from "@/features/dashboard/dashboardSlice";
import { calculateShiftProgress, formatMinutesToHm } from "@/utils/formatters";

describe("Dashboard utilities and slice", () => {
  it("formats minutes into hours and minutes", () => {
    expect(formatMinutesToHm(0)).toBe("0h 00m");
    expect(formatMinutesToHm(402)).toBe("6h 42m");
    expect(formatMinutesToHm(2292)).toBe("38h 12m");
  });

  it("calculates shift progress relative to 8h target", () => {
    expect(calculateShiftProgress(402, 480)).toEqual({
      percent: 84,
      remainingLabel: "1h 18m",
    });
  });

  it("updates ranges, birthday slide index, and birthday wishes", () => {
    let state = dashboardReducer(undefined, { type: "init" });
    state = dashboardReducer(state, setHoursRange("3m"));
    state = dashboardReducer(state, setSummaryRange("12m"));
    state = dashboardReducer(state, setBirthdayIndex(2));
    state = dashboardReducer(state, sendBirthdayWish("bday-3"));

    expect(state.hoursRange).toBe("3m");
    expect(state.summaryRange).toBe("12m");
    expect(state.birthdayIndex).toBe(2);
    expect(state.wishedIds).toContain("bday-3");
  });
});
