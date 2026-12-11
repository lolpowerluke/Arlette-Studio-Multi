import { describe, expect, it } from "vitest";
import { dayState } from "./days";

const opts = { today: "2026-01-01", minDate: "2026-01-16", maxDate: "2026-06-30", value: "2026-01-16", rangeEnd: "2026-02-16" };

describe("calendar dayState", () => {
  it("strikes the buffer days from today up to minDate", () => {
    expect(dayState("2026-01-01", opts).buffer).toBe(true);
    expect(dayState("2026-01-15", opts)).toMatchObject({ buffer: true, disabled: true });
    expect(dayState("2026-01-16", opts).buffer).toBe(false);
    expect(dayState("2025-12-31", opts)).toMatchObject({ buffer: false, disabled: true });
  });

  it("marks the pickup day as the start of the rental period", () => {
    expect(dayState("2026-01-16", opts)).toMatchObject({ selected: true, inRange: true, rangeStart: true });
  });

  it("highlights up to and including rangeEnd, following the duration", () => {
    expect(dayState("2026-02-16", opts).inRange).toBe(true);
    expect(dayState("2026-02-17", opts).inRange).toBe(false);
    const longer = { ...opts, rangeEnd: "2026-04-16" };
    expect(dayState("2026-03-20", longer).inRange).toBe(true);
  });

  it("has no period without a pickup day", () => {
    expect(dayState("2026-01-20", { ...opts, value: "" })).toMatchObject({ inRange: false, selected: false });
  });

  it("disables days after maxDate", () => {
    expect(dayState("2026-07-01", opts).disabled).toBe(true);
  });
});
