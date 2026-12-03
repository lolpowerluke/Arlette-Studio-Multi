import { describe, expect, it } from "vitest";
import type { BuggyFilters } from "@/api/buggies";
import { countActiveFilters, encodeFilters, parseFilters } from "./filters";

describe("filters codec", () => {
  it("round-trips a full filter set", () => {
    const filters: BuggyFilters = {
      q: "Belino",
      status: ["beschikbaar", "in_reparatie"],
      features: ["opvouwbaar", "kan_in_auto"],
      zone: "1A",
      includeLent: true,
      isNew: false,
    };
    const parsed = parseFilters(encodeFilters(filters));
    expect(parsed).toEqual({
      q: "Belino",
      status: ["beschikbaar", "in_reparatie"],
      features: ["opvouwbaar", "kan_in_auto"],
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
