import { describe, expect, it } from "vitest";
import { addMonths, daysBetween, minStartDate } from "./format";
import { cartBadgeLabel, contactErrors, formatMonths, rentalMonthOptions, rentalPrice, startDateRange, clampMonths, rentalLength, monthlyFromLabel } from "./rental";

describe("rental period helpers", () => {
  it("addMonths matches the backend and clamps month ends", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-11-15", 3)).toBe("2027-02-15");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
  });

  it("daysBetween counts whole days across DST and years", () => {
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2026-01-02", "2026-01-01")).toBe(-1);
  });

  it("rentalPrice multiplies the daily price by the period", () => {
    expect(rentalPrice(1.5, "2026-01-01", 1)).toEqual({ days: 31, total: 46.5 });
    expect(rentalPrice(0, "2026-01-01", 12).total).toBe(0);
  });

  it("cartBadgeLabel is empty, 1-10, then +10", () => {
    expect(cartBadgeLabel(0)).toBe("");
    expect(cartBadgeLabel(1)).toBe("1");
    expect(cartBadgeLabel(10)).toBe("10");
    expect(cartBadgeLabel(11)).toBe("+10");
  });
});

describe("rental form helpers", () => {
  it("formatMonths reads naturally", () => {
    expect(formatMonths(1)).toBe("1 maand");
    expect(formatMonths(5)).toBe("5 maanden");
    expect(formatMonths(12)).toBe("12 maanden");
  });

  it("contactErrors mirrors the backend rules", () => {
    expect(contactErrors({ contactName: "Sara", email: "sara@example.com", phone: "+32 470 12 34 56" })).toEqual({});
    expect(Object.keys(contactErrors({ contactName: " ", email: "x", phone: "12" }))).toEqual([
      "contactName", "email", "phone",
    ]);
  });
});

describe("rentalMonthOptions", () => {
  it("follows the buggy and maxRentalDays, like the backend", () => {
    expect(rentalMonthOptions(24, "2026-01-01", 365)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(rentalMonthOptions(24, "2026-01-01", 356)).toHaveLength(11);
    expect(rentalMonthOptions(3, "2026-01-01", 365)).toEqual([1, 2, 3]);
    expect(rentalMonthOptions(24, "2026-01-01", Infinity)).toHaveLength(24); // settings not loaded yet
    expect(rentalMonthOptions(12, "2026-01-01", 20)).toEqual([]);
    expect(rentalMonthOptions(12, "2027-03-01", 365)).toHaveLength(12); // over 29 Feb 2028
    expect(rentalLength("2027-03-01", "2028-03-01")).toBe(365);
    expect(rentalLength("2026-01-01", "2026-02-01")).toBe(31);
  });

  it("clampMonths keeps the choice inside the options", () => {
    expect(clampMonths(12, [1, 2, 3])).toBe(3);
    expect(clampMonths(2, [1, 2, 3])).toBe(2);
    expect(clampMonths(5, [])).toBe(0);
  });

  it("startDateRange runs from bufferDays to maxBufferDays", () => {
    expect(startDateRange(null).max).toBeUndefined(); // settings not loaded yet
    const { min, max } = startDateRange({ bufferDays: 15, maxBufferDays: 112 });
    expect(max).toBe(minStartDate(112));
    expect(min).toBe(minStartDate(15));
  });
});

describe("monthlyFromLabel", () => {
  it("prices the shortest month, whole euros without decimals", () => {
    expect(monthlyFromLabel(0.25)).toBe("Vanaf €7/maand");
    expect(monthlyFromLabel(0.3)).toBe("Vanaf €8,40/maand");
  });
});
