// Buggy passport: the inspection sheet filled in by hand when a buggy comes back
// after a rental. Each buggy type has its own checklist, edited by admins on
// "Overzicht Website" → Types and served by GET /api/buggy-types (subtitle + parts).
// The old hardcoded per-type map (PASSPORT_SHEETS) moved to the backend migration
// that seeds those columns.

import type { BuggyTypeEntry } from "@/api/types";

export interface PassportSheet {
  /** Line under the title ("ééndelige buggy", "Onderstel", …). */
  subtitle: string;
  /** Rows of the checklist, in print order. */
  parts: string[];
}

/** Quality grades, best to worst. */
export const PASSPORT_GRADES = ["A", "B", "C", "D"] as const;

/** Name of the type whose checklist is the fallback (new types start with it too). */
export const FALLBACK_TYPE = "plooibuggy";

/** Last resort when the API list has no usable plooibuggy entry either. */
export const DEFAULT_SHEET: PassportSheet = {
  subtitle: "ééndelige buggy",
  parts: ["Frame", "Handvaten", "Plooimechanisme & vergrendeling", "Voorwielen", "Achterwielen", "Rem", "Zitdoek"],
};

const findType = (name: string, types: BuggyTypeEntry[]): BuggyTypeEntry | undefined => {
  const key = name.trim().toLowerCase();
  return types.find((t) => t.name.trim().toLowerCase() === key);
};

/**
 * The sheet for a buggy type (case-insensitive), from the API list. A type that
 * is missing or has no parts gets the plooibuggy checklist (from the list, else
 * DEFAULT_SHEET) under its own capitalised name, so a passport can always be printed.
 */
export function passportSheet(type: string, types: BuggyTypeEntry[]): PassportSheet {
  const own = findType(type, types);
  if (own && own.parts.length > 0) return { subtitle: own.subtitle || own.name, parts: own.parts };

  const plooi = findType(FALLBACK_TYPE, types);
  const fallback = plooi && plooi.parts.length > 0 ? plooi : DEFAULT_SHEET;
  const name = type.trim();
  return {
    subtitle: name ? name.charAt(0).toUpperCase() + name.slice(1) : fallback.subtitle,
    parts: fallback.parts,
  };
}
