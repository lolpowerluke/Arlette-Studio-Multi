import { describe, expect, it } from "vitest";
import type { BuggyFilters } from "@/api/buggies";
import type { Buggy } from "@/api/types";
import { countActiveFilters, encodeFilters, matchesListFilters, parseFilters } from "./filters";

describe("filters codec", () => {
  it("round-trips a full filter set", () => {
    const filters: BuggyFilters = {
      q: "Belino",
      status: ["beschikbaar", "in_reparatie"],
      features: [4, 5],
      zone: "1A",
      includeLent: true,
      isNew: false,
    };
    const parsed = parseFilters(encodeFilters(filters));
    expect(parsed).toEqual({
      q: "Belino",
      status: ["beschikbaar", "in_reparatie"],
      features: [4, 5],
      zone: "1A",
      includeLent: true,
      isNew: false,
    });
  });

  it("omits defaults so empty state yields an empty URL", () => {
    const params = encodeFilters({});
    expect(params.toString()).toBe("");
    expect(parseFilters(new URLSearchParams())).toEqual({});
  });

  it("drops invalid enum values instead of passing them on", () => {
    const params = new URLSearchParams("status=hack&features=niet_echt&q=  x  ");
    expect(parseFilters(params)).toEqual({ q: "x" });
  });

  it("treats includeLent=false as the default (absent from URL)", () => {
    const params = encodeFilters({ includeLent: false });
    expect(params.toString()).toBe("");
    expect(parseFilters(params).includeLent).toBeUndefined();
  });

  it("parses repeatable status params", () => {
    const params = new URLSearchParams();
    params.append("status", "uitgeleend");
    params.append("status", "te_herstellen");
    expect(parseFilters(params).status).toEqual(["uitgeleend", "te_herstellen"]);
  });
});

describe("countActiveFilters", () => {
  it("counts panel filters but not the search text", () => {
    expect(countActiveFilters({ q: "belino" })).toBe(0);
    expect(
      countActiveFilters({ status: ["beschikbaar", "uitgeleend"], zone: "1A", isNew: false }),
    ).toBe(4);
  });
});

describe("browser-side list filters", () => {
  it("round-trips and drops unknown option ids", () => {
    const params = encodeFilters({ brands: ["Joolz"], colors: ["groen"], parts: ["zitje"], ages: ["0-8m"] });
    params.append("type", "bestaat_niet");
    params.append("kleur", "paars");
    expect(parseFilters(params)).toEqual({ brands: ["Joolz"], colors: ["groen"], parts: ["zitje"], ages: ["0-8m"] });
  });

  it("ORs within a section and ANDs across sections", () => {
    const buggy = { brand: "Joolz", color: "groen", type: "onderstel", maxWeightKg: 22 } as Buggy;
    expect(matchesListFilters(buggy, { brands: ["Joolz", "Thule"] })).toBe(true);
    expect(matchesListFilters(buggy, { brands: ["Joolz"], parts: ["zitje"] })).toBe(false);
    expect(matchesListFilters(buggy, { parts: ["zitje", "onderstel"], ages: ["8-18m"] })).toBe(true);
    expect(matchesListFilters(buggy, { colors: ["blauw"] })).toBe(false);
    expect(countActiveFilters({ brands: ["Joolz", "Thule"], colors: ["groen"] })).toBe(3);
  });
});

describe("colour filter", () => {
  it("'geen' matches buggies without a colour", () => {
    const none = { color: null } as Buggy;
    const green = { color: "groen" } as Buggy;
    expect(parseFilters(new URLSearchParams("kleur=geen")).colors).toEqual(["geen"]);
    expect(matchesListFilters(none, { colors: ["geen"] })).toBe(true);
    expect(matchesListFilters(green, { colors: ["geen"] })).toBe(false);
    expect(matchesListFilters(green, { colors: ["geen", "groen"] })).toBe(true);
  });
});
