// Dutch labels for contract enums. Single source — every screen renders these.
import type { BuggyColor, BuggyFeature, BuggyStatus, BuggyType, SeatType } from "@/api/types";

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

// TODO(designer): confirm the Dutch copy against the Figma frames.
export const featureLabels: Record<BuggyFeature, string> = {
  zandstrand_geschikt: "Geschikt voor zand & strand",
  uitneembare_veiligheidsbeugel: "Uitneembare veiligheidsbeugel",
  trap_stoeprandvriendelijk: "Trap- & stoeprandvriendelijk",
  opvouwbaar: "Opvouwbaar",
  kan_in_auto: "Past in de auto",
  extra_opbergruimte: "Extra opbergruimte",
  afneembare_wasbare_bekleding: "Afneembare, wasbare bekleding",
};

// Chip colour per status — class names from css/cards.css (global).
export const statusChipClass: Record<BuggyStatus, string> = {
  beschikbaar: "chipGreen",
  uitgeleend: "chipYellow",
  te_herstellen: "chipPink",
  in_reparatie: "chipPink",
};

// Wizard categories (NeedOption.category). Unknown ids fall back to a capitalised raw id.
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
