import type { Theme } from "@/api/types";
import { mockTheme } from "./data";
import { sleep } from "./utils";


let theme: Theme = { ...mockTheme };

export async function getTheme(): Promise<Theme> {
  await sleep();
  return { ...theme };
}

export async function updateTheme(input: Theme): Promise<Theme> {
  await sleep();
  theme = { ...input };
  return { ...theme };
}
