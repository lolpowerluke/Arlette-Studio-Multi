import { api } from "./client";
import type { MatchResult, NeedOption } from "./types";

export function getNeeds(): Promise<NeedOption[]> {
  return api<NeedOption[]>("/api/needs");
}

/** `needs` = selected NeedOption ids. */
export function match(needs: string[]): Promise<MatchResult> {
  return api<MatchResult>("/api/match", { method: "POST", json: { needs } });
}
