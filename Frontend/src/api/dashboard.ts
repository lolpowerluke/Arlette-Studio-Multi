import { api } from "./client";
import type { DashboardStats } from "./types";

export function getDashboard(): Promise<DashboardStats> {
  return api<DashboardStats>("/api/dashboard");
}
