import { describe, expect, it } from "vitest";
import type { BuggyFeature, BuggyStatus } from "@/api/types";
import { mockBuggies, mockNeeds, mockSettings, mockTheme, mockVolunteers } from "./data";

const STATUSES: BuggyStatus[] = [
  "beschikbaar",
  "uitgeleend",
  "te_herstellen",
  "in_reparatie",
];

const FEATURES: BuggyFeature[] = [
  "zandstrand_geschikt",
  "uitneembare_veiligheidsbeugel",
  "trap_stoeprandvriendelijk",
  "opvouwbaar",
  "kan_in_auto",
  "extra_opbergruimte",
  "afneembare_wasbare_bekleding",
];

describe("mock seed data", () => {
  it("buggies conform to the Buggy contract", () => {
    expect(mockBuggies.length).toBeGreaterThan(0);
    for (const buggy of mockBuggies) {
      expect(STATUSES).toContain(buggy.status);
      for (const feature of buggy.features) expect(FEATURES).toContain(feature);
      expect(Array.isArray(buggy.images)).toBe(true);
      expect(typeof buggy.isNew).toBe("boolean");
      expect(typeof buggy.code).toBe("string");
      expect(typeof buggy.createdAt).toBe("string");
    }
  });

  it("covers every BuggyStatus so screens can be tested in every state", () => {
    for (const status of STATUSES) {
      expect(mockBuggies.some((b) => b.status === status)).toBe(true);
    }
  });

  it("volunteer codes are 6-digit strings (leading zeros preserved)", () => {
    expect(mockVolunteers.length).toBeGreaterThan(0);
    for (const volunteer of mockVolunteers) {
      expect(volunteer.code).toMatch(/^\d{6}$/);
      expect(typeof volunteer.code).toBe("string");
    }
  });

  it("need ids are unique and map to valid features", () => {
    const ids = mockNeeds.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const need of mockNeeds) {
      expect(need.label).toBeTruthy();
      expect(need.info).toBeTruthy();
      for (const feature of need.features) expect(FEATURES).toContain(feature);
    }
  });

  it("settings are contract-shaped numbers", () => {
    expect(mockSettings).toEqual({
      bufferDays: expect.any(Number),
      minimumPrice: expect.any(Number),
    });
  });

  it("theme has all seven hex colours", () => {
    const keys = [
      "background1", "background2", "textOnBackground1", "textOnBackground2",
      "textOnButton", "accent1", "accent2",
    ];
    expect(Object.keys(mockTheme).sort()).toEqual([...keys].sort());
    for (const value of Object.values(mockTheme)) {
      expect(value).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });
});
