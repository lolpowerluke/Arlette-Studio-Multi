import type { Settings } from "@/api/types";
import { mockSettings } from "./data";
import { sleep } from "./utils";


let settings: Settings = { ...mockSettings };

export async function getSettings(): Promise<Settings> {
  await sleep();
  return { ...settings };
}

export async function updateSettings(input: Settings): Promise<Settings> {
  await sleep();
  settings = { ...input };
  return { ...settings };
}
