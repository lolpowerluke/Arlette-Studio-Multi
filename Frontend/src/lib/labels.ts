// Dutch labels for contract enums. Single source — every screen renders these.
import type { BuggyColor, BuggyStatus, BuggyType, SeatType } from "@/api/types";

export const statusLabels: Record<BuggyStatus, string> = {
  beschikbaar: "Beschikbaar",
  uitgeleend: "Uitgeleend",
  te_herstellen: "Te herstellen",
  in_reparatie: "In reparatie",
};

// Public side (catalogue, product page): both repair statuses read as one.
export const publicStatusLabels: Record<BuggyStatus, string> = {
  ...statusLabels,
  te_herstellen: "In herstel",
  in_reparatie: "In herstel",
};

export const typeLabels: Record<BuggyType, string> = {
  plooibuggy: "Plooibuggy",
  onderstel: "Onderstel",
  draagmand: "Draagmand",
  zitje: "Zitje",
};

export const colorLabels: Record<BuggyColor, string> = {
  beige: "Beige",
  blauw: "Blauw",
  bruin: "Bruin",
  grijs: "Grijs",
  groen: "Groen",
  oranje: "Oranje",
  multi: "Multi",
};

/** Dot shown next to each colour name: a CSS background, set in css/consts/colours.css. */
export const colorSwatches: Record<BuggyColor, string> = {
  beige: "var(--buggy-colour-beige)",
  blauw: "var(--buggy-colour-blauw)",
  bruin: "var(--buggy-colour-bruin)",
  grijs: "var(--buggy-colour-grijs)",
  groen: "var(--buggy-colour-groen)",
  oranje: "var(--buggy-colour-oranje)",
  multi: "var(--buggy-colour-multi)",
};

export const seatTypeLabels: Record<SeatType, string> = {
  tegen_rijrichting: "Zitje, tegen rijrichting",
  met_rijrichting: "Zitje, met rijrichting",
  omkeerbaar: "Zitje kan beide kanten op (omkeerbare zitting)",
};

/** "Draagt tot" options; any other stored weight is still shown as-is. */
export const WEIGHT_OPTIONS = [15, 22];

export function formatWeight(kg: number): string {
  if (kg === 15) return "Tot 15 kg (± 3 jaar)";
  if (kg === 22) return "Tot 22 kg (± 4 jaar)";
  return `Tot ${kg} kg`;
}

// Chip colour per status — class names from css/cards.css (global).
export const statusChipClass: Record<BuggyStatus, string> = {
  beschikbaar: "chipGreen",
  uitgeleend: "chipYellow",
  te_herstellen: "chipPink",
  in_reparatie: "chipPink",
};

// Wizard categories (Feature.category). Unknown names fall back to a capitalised raw id.
export const categoryLabels: Record<string, string> = {
  draagmand: "Draagmand",
  wielen: "Wielen",
  bekleding: "Bekleding",
  vervoer: "Vervoer",
};

export function categoryLabel(category: string): string {
  return categoryLabels[category] ?? category.charAt(0).toUpperCase() + category.slice(1);
}

// TODO(designer): only 12 is confirmed ("Tot 1 jaar"); other values are a best guess.
export function formatRentalMonths(months: number): string {
  if (months >= 12) return "Tot 1 jaar";
  if (months === 1) return "Tot 1 maand";
  return `Tot ${months} maanden`;
}
