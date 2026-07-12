import { describe, expect, it } from "vitest";
import { median } from "./statistics";

describe("median", () => {
  it("ignores null and non-finite observations", () => {
    expect(median([3, null, 1, Number.NaN, 2])).toBe(2);
  });

  it("averages the middle pair", () => {
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it("returns null when no usable value exists", () => {
    expect(median([null, undefined, Number.NaN])).toBeNull();
  });
});

