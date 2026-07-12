import { describe, expect, it } from "vitest";
import { calculateOneYearReturn } from "./returns";

describe("calculateOneYearReturn", () => {
  it("uses adjusted NAV and the latest point on or before the target date", () => {
    const result = calculateOneYearReturn(
      [
        { date: "2025-06-30", adjustedNav: 1 },
        { date: "2025-07-04", adjustedNav: 1.1 },
        { date: "2026-07-04", adjustedNav: 1.32 }
      ],
      "2026-07-04"
    );
    expect(result).toBeCloseTo(20, 8);
  });

  it("falls forward when the target date has no earlier observation", () => {
    const result = calculateOneYearReturn(
      [
        { date: "2025-07-07", adjustedNav: 1 },
        { date: "2026-07-04", adjustedNav: 1.25 }
      ],
      "2026-07-04"
    );
    expect(result).toBeCloseTo(25, 8);
  });

  it("returns null for insufficient or invalid data", () => {
    expect(calculateOneYearReturn([{ date: "2026-07-04", adjustedNav: 1 }])).toBeNull();
    expect(
      calculateOneYearReturn([
        { date: "2025-07-04", adjustedNav: 0 },
        { date: "2026-07-04", adjustedNav: 1 }
      ])
    ).toBeNull();
  });
});

