import { api } from "./client";
import type { Feature, FeatureCategory, FeatureId, FeatureInput, MatchResult } from "./types";

/** GET /api/features: every feature, with its category and buggy count. */
export function getFeatures(): Promise<Feature[]> {
  return api<Feature[]>("/api/features");
}

/** GET /api/feature-categories: "draagmand", "wielen", ... with their feature count. */
export function getFeatureCategories(): Promise<FeatureCategory[]> {
  return api<FeatureCategory[]>("/api/feature-categories");
}

export function createFeatureCategory(name: string): Promise<FeatureCategory> {
  return api<FeatureCategory>("/api/feature-categories", { method: "POST", json: { name } });
}

export function renameFeatureCategory(id: number, name: string): Promise<FeatureCategory> {
  return api<FeatureCategory>(`/api/feature-categories/${id}`, { method: "PUT", json: { name } });
}

/** 409 while the category still has features. */
export function deleteFeatureCategory(id: number): Promise<void> {
  return api<void>(`/api/feature-categories/${id}`, { method: "DELETE" });
}

export function createFeature(input: FeatureInput): Promise<Feature> {
  return api<Feature>("/api/features", { method: "POST", json: input });
}

export function updateFeature(id: FeatureId, input: FeatureInput): Promise<Feature> {
  return api<Feature>(`/api/features/${id}`, { method: "PUT", json: input });
}

/** Also unlinks it from every buggy. */
export function deleteFeature(id: FeatureId): Promise<void> {
  return api<void>(`/api/features/${id}`, { method: "DELETE" });
}

/** POST /api/match: best available buggy for the chosen features, plus up to 4 runners-up. */
export function match(features: FeatureId[]): Promise<MatchResult> {
  return api<MatchResult>("/api/match", { method: "POST", json: { features } });
}
