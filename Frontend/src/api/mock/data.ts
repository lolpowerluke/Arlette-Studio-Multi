// Seed data shaped exactly like the contract types (Frontend/TASKS.md).
// Covers every BuggyStatus and a spread of features/isNew so screens can be
// smoke-tested in every state.

import type {
  Buggy,
  NeedOption,
  Settings,
  Theme,
  Volunteer,
} from "@/api/types";

export const mockTheme: Theme = {
  background1: "#F4EFD7",
  background2: "#2F3130",
  textOnBackground1: "#2F3130",
  textOnBackground2: "#F4EFD7",
  textOnButton: "#F4EFD7",
  accent1: "#E6496F",
  accent2: "#95CBBD",
};

export const mockSettings: Settings = {
  bufferDays: 15,
  minimumPrice: 15.6,
};

export const mockVolunteers: Volunteer[] = [
  // Names/codes mirror the backend seed script (Backend/TASKS.md) so the same
  // credentials work in mock mode and against the real backend.
  { id: 1, firstName: "Jan", lastName: "Allen", code: "075647" },
  { id: 2, firstName: "Tom", lastName: "Peeters", code: "482913" },
  { id: 3, firstName: "Elke", lastName: "De Smet", code: "390214" },
];

export const mockBuggies: Buggy[] = [
  {
    id: 1, code: "1234567890", name: "Belino Prima", brand: "AroTeam",
    status: "beschikbaar", zone: "1A", maxWeightKg: 15, maxRentalMonths: 12,
    features: ["zandstrand_geschikt", "opvouwbaar", "kan_in_auto", "extra_opbergruimte"],
    images: [], isNew: false, createdAt: "2024-03-01T09:00:00.000Z",
  },
  {
    id: 2, code: "1234567891", name: "Nova 3", brand: "Maxi-Cosi",
    status: "uitgeleend", zone: "2B", maxWeightKg: 15, maxRentalMonths: 12,
    features: ["opvouwbaar", "kan_in_auto", "afneembare_wasbare_bekleding"],
    images: [], isNew: true, createdAt: "2024-04-12T09:00:00.000Z",
  },
  {
    id: 3, code: "1234567892", name: "Duowagen Comfort", brand: "AroTeam",
    status: "beschikbaar", zone: "1A", maxWeightKg: 20, maxRentalMonths: 6,
    features: ["extra_opbergruimte", "trap_stoeprandvriendelijk", "zandstrand_geschikt"],
    images: [], isNew: false, createdAt: "2024-02-20T09:00:00.000Z",
  },
  {
    id: 4, code: "1234567893", name: "Buggy Lite", brand: "Bébéjou",
    status: "te_herstellen", zone: "3C", maxWeightKg: 15, maxRentalMonths: 12,
    features: ["opvouwbaar", "afneembare_wasbare_bekleding"],
    images: [], isNew: false, createdAt: "2024-01-15T09:00:00.000Z",
  },
  {
    id: 5, code: "1234567894", name: "Tweelingbuggy Twin", brand: "AroTeam",
    status: "in_reparatie", zone: "1A", maxWeightKg: 22, maxRentalMonths: 12,
    features: ["extra_opbergruimte", "trap_stoeprandvriendelijk"],
    images: [], isNew: false, createdAt: "2023-11-05T09:00:00.000Z",
  },
  {
    id: 6, code: "1234567895", name: "Belino Junior", brand: "AroTeam",
    status: "beschikbaar", zone: "1B", maxWeightKg: 15, maxRentalMonths: 3,
    features: ["uitneembare_veiligheidsbeugel", "kan_in_auto", "afneembare_wasbare_bekleding"],
    images: [], isNew: true, createdAt: "2024-06-01T09:00:00.000Z",
  },
  {
    id: 7, code: "1234567896", name: "Strandbuggy Max", brand: "Maxi-Cosi",
    status: "beschikbaar", zone: "2A", maxWeightKg: 15, maxRentalMonths: 12,
    features: ["zandstrand_geschikt", "extra_opbergruimte", "opvouwbaar"],
    images: [], isNew: false, createdAt: "2024-05-10T09:00:00.000Z",
  },
  {
    id: 8, code: "1234567897", name: "Citybuggy Compact", brand: "Bébéjou",
    status: "uitgeleend", zone: "1A", maxWeightKg: 15, maxRentalMonths: 6,
    features: ["trap_stoeprandvriendelijk", "opvouwbaar", "kan_in_auto"],
    images: [], isNew: false, createdAt: "2024-03-22T09:00:00.000Z",
  },
];

export const mockNeeds: NeedOption[] = [
  {
    id: "ruimte",
    label: "veel ruimte",
    category: "draagmand",
    info: "Een ruimere draagmand geeft het kind meer plaats en biedt ruimte om spullen mee te nemen.",
    features: ["extra_opbergruimte"],
  },
  {
    id: "ondersteuning",
    label: "meer ondersteuning",
    category: "draagmand",
    info: "Een uitneembare veiligheidsbeugel geeft het kind extra steun tijdens het zitten.",
    features: ["uitneembare_veiligheidsbeugel"],
  },
  {
    id: "wandelen",
    label: "veel wandelen",
    category: "wielen",
    info: "Voor lange wandelingen wil je wielen die ook op zand en oneffen terrein goed rollen.",
    features: ["zandstrand_geschikt", "trap_stoeprandvriendelijk"],
  },
  {
    id: "korte_afstanden",
    label: "korte afstanden",
    category: "wielen",
    info: "Voor korte afstanden telt vooral gemak: snel opvouwen en licht in de auto krijgen.",
    features: ["opvouwbaar", "kan_in_auto"],
  },
  {
    id: "schoonhouden",
    label: "gemakkelijk schoon te houden",
    category: "bekleding",
    info: "Afneembare, wasbare bekleding laat je toe de buggy snel terug fris te maken.",
    features: ["afneembare_wasbare_bekleding"],
  },
  {
    id: "veel_onderweg",
    label: "vaak onderweg",
    category: "vervoer",
    info: "Een buggy die makkelijk in de auto past, maakt elke rit eenvoudiger.",
    features: ["kan_in_auto", "opvouwbaar"],
  },
];
