import { describe, expect, it } from "vitest";
import { optionalNumber, parseCsv } from "./csv";

describe("parseCsv", () => {
  it("supports commas, quotes and line breaks in quoted fields", () => {
    expect(parseCsv('code,label\n1,"A, ""quoted"" label"\n2,"two\nlines"')).toEqual([
      { code: "1", label: 'A, "quoted" label' },
      { code: "2", label: "two\nlines" }
    ]);
  });

  it("parses optional finite numbers without turning blanks into zero", () => {
    expect(optionalNumber(" ")).toBeNull();
    expect(optionalNumber("-1.2")).toBe(-1.2);
    expect(() => optionalNumber("not-a-number")).toThrow();
  });
});

