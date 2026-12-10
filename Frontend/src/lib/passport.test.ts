import { describe, expect, it } from "vitest";
import type { BuggyTypeEntry } from "@/api/types";
import { DEFAULT_SHEET, passportSheet } from "./passport";

const entry = (id: number, name: string, subtitle: string, parts: string[]): BuggyTypeEntry => ({
  id,
  name,
  prefix: name.slice(0, 2).toUpperCase(),
  buggyCount: 0,
  subtitle,
  parts,
});

const plooi = entry(1, "plooibuggy", "ééndelige buggy", ["Frame", "Handvaten", "Rem"]);
const draagmand = entry(2, "draagmand", "Ligmand", ["Kuip / bak", "Matras"]);

describe("passportSheet", () => {
  it("default sheet has parts, without duplicates", () => {
    expect(DEFAULT_SHEET.parts.length).toBeGreaterThan(0);
    expect(new Set(DEFAULT_SHEET.parts).size).toBe(DEFAULT_SHEET.parts.length);
  });

  it("uses the type's own subtitle and parts, regardless of case", () => {
    expect(passportSheet("Draagmand", [plooi, draagmand])).toEqual({ subtitle: "Ligmand", parts: draagmand.parts });
  });

  it("falls back to the plooibuggy parts from the list for an unknown type", () => {
    expect(passportSheet("wandelwagen", [plooi, draagmand])).toEqual({ subtitle: "Wandelwagen", parts: plooi.parts });
  });

  it("falls back to the plooibuggy parts when the type has no parts", () => {
    const empty = entry(3, "zitje", "Zitje", []);
    expect(passportSheet("zitje", [plooi, empty])).toEqual({ subtitle: "Zitje", parts: plooi.parts });
  });

  it("falls back to the default sheet without a usable plooibuggy", () => {
    expect(passportSheet("wandelwagen", [draagmand])).toEqual({ subtitle: "Wandelwagen", parts: DEFAULT_SHEET.parts });
    expect(passportSheet("", [])).toEqual(DEFAULT_SHEET);
  });
});
