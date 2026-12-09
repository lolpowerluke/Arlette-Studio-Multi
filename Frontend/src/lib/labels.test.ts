import { describe, expect, it } from "vitest";
import type { BuggyStatus } from "@/api/types";
import { formatRentalMonths, formatWeight, publicStatusLabels, statusLabels } from "./labels";

const ALL_STATUSES: BuggyStatus[] = [
  "beschikbaar",
  "uitgeleend",
  "te_herstellen",
  "in_reparatie",
];

describe("labels", () => {
  it("covers every BuggyStatus", () => {
    expect(Object.keys(statusLabels).sort()).toEqual([...ALL_STATUSES].sort());
  });

  it("shows both repair statuses as 'In herstel' publicly", () => {
    expect(publicStatusLabels.te_herstellen).toBe("In herstel");
    expect(publicStatusLabels.in_reparatie).toBe("In herstel");
    expect(publicStatusLabels.uitgeleend).toBe(statusLabels.uitgeleend);
  });

  it("formats weight", () => {
    expect(formatWeight(15)).toBe("Tot 15 kg (± 3 jaar)");
    expect(formatWeight(18)).toBe("Tot 18 kg");
  });

  it("formats rental months", () => {
    expect(formatRentalMonths(12)).toBe("Tot 1 jaar");
    expect(formatRentalMonths(1)).toBe("Tot 1 maand");
    expect(formatRentalMonths(6)).toBe("Tot 6 maanden");
  });
});
