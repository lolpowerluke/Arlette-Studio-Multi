import { describe, expect, it } from "vitest";
import { removeById, replaceById, sortByName } from "./list";

const a = { id: 1, name: "Één" };
const b = { id: 2, name: "beta" };

describe("list helpers", () => {
  it("sorts by name in Dutch order", () => {
    expect(sortByName([b, a]).map((x) => x.id)).toEqual([2, 1]);
  });
  it("replaces and removes by id", () => {
    expect(replaceById([a, b], { id: 2, name: "x" })[1].name).toBe("x");
    expect(removeById([a, b], 1)).toEqual([b]);
  });
});
