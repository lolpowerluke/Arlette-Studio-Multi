// URL search-param codec for the catalogue filters (FilterPanel state lives in the URL).
import type { BuggyFeature, BuggyStatus } from "@/api/types";
import type { BuggyFilters } from "@/api/buggies";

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

/** URL -> filters. Unknown or invalid values are dropped silently. */
export function parseFilters(params: URLSearchParams): BuggyFilters {
  const filters: BuggyFilters = {};

  const q = params.get("q")?.trim();
  if (q) filters.q = q;

  const status = params.getAll("status").filter((s): s is BuggyStatus =>
    (STATUSES as string[]).includes(s),
  );
  if (status.length) filters.status = status;

  const features = (params.get("features")?.split(",") ?? []).filter((f): f is BuggyFeature =>
    (FEATURES as string[]).includes(f),
  );
  if (features.length) filters.features = features;

  const zone = params.get("zone")?.trim();
  if (zone) filters.zone = zone;

  if (params.get("includeLent") === "true") filters.includeLent = true;

  const isNew = params.get("isNew");
  if (isNew === "true") filters.isNew = true;
  else if (isNew === "false") filters.isNew = false;

  return filters;
}

/** How many filters are set in the panel (the search text is not one of them). */
export function countActiveFilters(filters: BuggyFilters): number {
  return (
    (filters.status?.length ?? 0) +
    (filters.features?.length ?? 0) +
    (filters.zone ? 1 : 0) +
    (filters.includeLent ? 1 : 0) +
    (filters.isNew !== undefined ? 1 : 0)
  );
}

/** Filters -> URL params. Defaults are omitted to keep URLs short. */
export function encodeFilters(filters: BuggyFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  for (const status of filters.status ?? []) params.append("status", status);
  if (filters.features?.length) params.set("features", filters.features.join(","));
  if (filters.zone) params.set("zone", filters.zone);
  if (filters.includeLent) params.set("includeLent", "true");
  if (filters.isNew !== undefined) params.set("isNew", String(filters.isNew));
  return params;
}
