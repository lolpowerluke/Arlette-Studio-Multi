import { describe, expect, it } from "vitest";
import type { BuggyType } from "@/api/types";
import { typeLabels } from "./labels";
import { PASSPORT_SHEETS, passportSheet } from "./passport";

describe("passport sheets", () => {
  it("has a sheet for every BuggyType", () => {
    expect(Object.keys(PASSPORT_SHEETS).sort()).toEqual(Object.keys(typeLabels).sort());
  });

  it("every sheet has parts, without duplicates", () => {
    for (const sheet of Object.values(PASSPORT_SHEETS)) {
      expect(sheet.parts.length).toBeGreaterThan(0);
      expect(new Set(sheet.parts).size).toBe(sheet.parts.length);
    }
  });

  it("finds a sheet regardless of case", () => {
    expect(passportSheet("Draagmand" as BuggyType).subtitle).toBe("Ligmand");
  });

  it("falls back to the one-piece checklist for an unknown type", () => {
    const sheet = passportSheet("wandelwagen");
    expect(sheet.subtitle).toBe("Wandelwagen");
    expect(sheet.parts).toEqual(PASSPORT_SHEETS.plooibuggy.parts);
  });
});
