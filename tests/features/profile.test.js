import { describe, expect, it } from "vitest";
import { formatProfileDate } from "../../src/features/profile/utils/profileUtils.js";

describe("profile display helpers", () => {
  it("formats ISO profile dates without timezone shifting", () => {
    expect(formatProfileDate("1994-08-14")).toBe("14 Aug 1994");
  });

  it("keeps empty or non-date values safe to display", () => {
    expect(formatProfileDate("")).toBe("Not provided");
    expect(formatProfileDate("unknown")).toBe("unknown");
  });
});
