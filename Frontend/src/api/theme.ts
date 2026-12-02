import { api } from "./client";
import type { Theme } from "./types";

export function getTheme(options: { signal?: AbortSignal } = {}): Promise<Theme> {
  return api<Theme>("/api/theme", options);
}

export function updateTheme(theme: Theme): Promise<Theme> {
  return api<Theme>("/api/theme", { method: "PUT", json: theme });
}
