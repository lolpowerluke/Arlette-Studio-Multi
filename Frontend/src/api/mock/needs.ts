import { allBuggies } from "./buggies";
import { mockNeeds } from "./data";

const sleep = (ms = 150): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
export async function getNeeds() {
  await sleep();
  return mockNeeds.map((n) => ({ ...n, features: [...n.features] }));
}

export async function match(needs: string[]) {
  await sleep();

  const wanted = new Set(
    mockNeeds.filter((n) => needs.includes(n.id)).flatMap((n) => n.features),
  );

  const scored = allBuggies()
    .map((buggy) => ({
      buggy,
      score: buggy.features.filter((f) => wanted.has(f)).length,
      available: buggy.status === "beschikbaar",
    }))
    .sort((a, b) => Number(b.available) - Number(a.available) || b.score - a.score);

  const best = scored.find((s) => s.score > 0);
  const alsoSee = scored
    .filter((s) => s.buggy.id !== best?.buggy.id)
    .slice(0, 4)
    .map((s) => s.buggy);

  return { match: best ? best.buggy : null, alsoSee };
}
