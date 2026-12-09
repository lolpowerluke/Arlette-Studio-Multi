import { api } from "./client";
import type { Feature, FeatureId, MatchResult } from "./types";

/** GET /api/features: every feature, with its category and buggy count. */
export function getFeatures(): Promise<Feature[]> {
  return api<Feature[]>("/api/features");
}

/** POST /api/match: best available buggy for the chosen features, plus up to 4 runners-up. */
export function match(features: FeatureId[]): Promise<MatchResult> {
  return api<MatchResult>("/api/match", { method: "POST", json: { features } });
}
