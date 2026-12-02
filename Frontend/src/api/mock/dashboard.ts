import type { DashboardStats } from "@/api/types";
import { allBuggies } from "./buggies";
import { mockVolunteers } from "./data";

const sleep = (ms = 100): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

export async function getDashboard(): Promise<DashboardStats> {
  await sleep();

  const buggies = { beschikbaar: 0, uitgeleend: 0, te_herstellen: 0, in_reparatie: 0 };
  for (const buggy of allBuggies()) buggies[buggy.status]++;

  return {
    volunteers: { used: mockVolunteers.length, total: 20 },
    buggies,
  };
}
