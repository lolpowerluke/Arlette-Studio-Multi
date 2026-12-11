import { describe, expect, it } from "vitest";
import { formatEuros, formatPhone, minStartDate } from "./format";

describe("format helpers", () => {
  it("minStartDate returns a YYYY-MM-DD date bufferDays from today", () => {
    expect(minStartDate(15)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // Lexical comparison works for zero-padded ISO dates.
    expect(minStartDate(15) > minStartDate(0)).toBe(true);
    expect(minStartDate(0) === minStartDate(0)).toBe(true);
  });

  it("formats euros: whole without decimals, else two", () => {
    expect(formatEuros(15.6)).toBe("€15,60");
    expect(formatEuros(15)).toBe("€15");
    expect(formatEuros(0.7)).toBe("€0,70");
    expect(formatEuros(14.999)).toBe("€15");
  });
});

describe("formatPhone", () => {
  it("groups digits as +yy xxx xx xx xx", () => {
    expect(formatPhone("32470123456")).toBe("+32 470 12 34 56");
    expect(formatPhone("0470 12 34 56")).toBe("+32 470 12 34 56");
    expect(formatPhone("+31 6123")).toBe("+31 612 3");
    expect(formatPhone("+32 470 12 34 56 99")).toBe("+32 470 12 34 56");
    expect(formatPhone("")).toBe("");
  });
});
