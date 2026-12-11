import { describe, expect, it } from "vitest";
import { loadFilterQuery, saveFilterQuery } from "./filterSession";

const memory = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
};

describe("filterSession", () => {
  it("round-trips a query per key", () => {
    const store = memory();
    saveFilterQuery("catalogus", "brands=Joolz&types=duo", store);
    expect(loadFilterQuery("catalogus", store)).toBe("brands=Joolz&types=duo");
    expect(loadFilterQuery("admin", store)).toBeNull();
  });

  it("forgets on an empty query", () => {
    const store = memory();
    saveFilterQuery("catalogus", "types=duo", store);
    saveFilterQuery("catalogus", "", store);
    expect(loadFilterQuery("catalogus", store)).toBeNull();
  });

  it("survives a throwing or missing store", () => {
    const broken = { getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); }, removeItem: () => {} };
    expect(() => saveFilterQuery("x", "a=1", broken)).not.toThrow();
    expect(loadFilterQuery("x", broken)).toBeNull();
    expect(loadFilterQuery("x", null)).toBeNull();
  });
});
