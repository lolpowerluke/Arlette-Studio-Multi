// Buggy passport: the inspection sheet filled in by hand when a buggy comes back
// after a rental. Each type has its own list of parts to check.

export interface PassportSheet {
  /** Line under the title ("ééndelige buggy", "Onderstel", …). */
  subtitle: string;
  /** Rows of the checklist, in print order. */
  parts: string[];
}

export const PASSPORT_SHEETS: Record<string, PassportSheet> = {
  plooibuggy: {
    subtitle: "ééndelige buggy",
    parts: [
      "Frame",
      "Handvaten",
      "Plooimechanisme & vergrendeling",
      "Voorwielen",
      "Achterwielen",
      "Rem",
      "Zitdoek",
      "Gordel & gesp",
      "Kap",
      "Mand",
    ],
  },
  onderstel: {
    subtitle: "Onderstel",
    parts: [
      "Frame",
      "Duwstang",
      "Plooimechanisme & vergrendeling",
      "Voorwielen",
      "Achterwielen",
      "Rem",
      "Boodschappenmand",
      "Adapters zitje/ ligmand",
      "Adapters autostoel groep 0",
    ],
  },
  draagmand: {
    subtitle: "Ligmand",
    parts: [
      "Kuip / bak",
      "Matras",
      "Binnenbekleding",
      "Kap",
      "Schort / afdekhoes",
      "Draaggreep",
      "Klikbevestiging",
    ],
  },
  zitje: {
    subtitle: "Zitje",
    parts: [
      "Zitframe",
      "Bekleding",
      "Gordel & Gesp",
      "Beugel (bumperbar)",
      "Kap",
      "Voetensteun",
      "Rugverstelling",
      "Klikbevestiging",
    ],
  },
};

/** Quality grades, best to worst. */
export const PASSPORT_GRADES = ["A", "B", "C", "D"] as const;

/**
 * The sheet for a buggy type (case-insensitive). Admins can add or rename types
 * in the API; a type without its own sheet gets the one-piece buggy checklist
 * under its own name, so a passport can always be printed.
 */
export function passportSheet(type: string): PassportSheet {
  const sheet = PASSPORT_SHEETS[type.trim().toLowerCase()];
  if (sheet) return sheet;
  const name = type.trim();
  return {
    subtitle: name ? name.charAt(0).toUpperCase() + name.slice(1) : PASSPORT_SHEETS.plooibuggy.subtitle,
    parts: PASSPORT_SHEETS.plooibuggy.parts,
  };
}
