import { ApiError } from "@/api/client";
import type { Buggy, BuggyInput } from "@/api/types";
import type { BuggyFilters } from "@/api/buggies";
import { mockBuggies } from "./data";

const sleep = (ms = 120): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

let buggies: Buggy[] = mockBuggies.map((b) => ({ ...b, features: [...b.features], images: [...b.images] }));
let nextId = 1000;
let nextCode = 1234567898;

const clone = (b: Buggy): Buggy => ({ ...b, features: [...b.features], images: [...b.images] });

function findOrThrow(id: number): Buggy {
  const buggy = buggies.find((b) => b.id === id);
  if (!buggy) throw new ApiError(404, "NOT_FOUND", "Buggy niet gevonden.");
  return buggy;
}

export async function getBuggies(filters: BuggyFilters = {}): Promise<Buggy[]> {
  await sleep();
  let out = [...buggies];
  const { q, status, features, zone, includeLent, isNew } = filters;
  if (q) {
    const needle = q.toLowerCase();
    out = out.filter((b) => b.name.toLowerCase().includes(needle) || b.brand.toLowerCase().includes(needle));
  }
  if (status?.length) out = out.filter((b) => status.includes(b.status));
  if (features?.length) out = out.filter((b) => features.every((f) => b.features.includes(f)));
  if (zone) out = out.filter((b) => b.zone === zone);
  if (includeLent === false) out = out.filter((b) => b.status !== "uitgeleend");
  if (isNew !== undefined) out = out.filter((b) => b.isNew === isNew);
  return out.map(clone);
}

export async function getBuggy(id: number): Promise<Buggy> {
  await sleep();
  return clone(findOrThrow(id));
}

export async function getRelatedBuggies(id: number): Promise<Buggy[]> {
  await sleep();
  const self = findOrThrow(id);
  const others = buggies.filter((b) => b.id !== id);
  const shared = others.filter((b) => b.features.some((f) => self.features.includes(f)));
  const rest = others.filter((b) => !shared.includes(b));
  return [...shared, ...rest].slice(0, 4).map(clone);
}

export async function createBuggy(input: BuggyInput): Promise<Buggy> {
  await sleep();
  const buggy: Buggy = {
    ...input,
    features: [...input.features],
    id: nextId++,
    code: String(nextCode++),
    images: [],
    createdAt: new Date().toISOString(),
  };
  buggies.push(buggy);
  return clone(buggy);
}

export async function updateBuggy(id: number, input: BuggyInput): Promise<Buggy> {
  await sleep();
  const buggy = findOrThrow(id);
  Object.assign(buggy, input, { features: [...input.features] });
  return clone(buggy);
}

export async function deleteBuggy(id: number): Promise<void> {
  await sleep();
  findOrThrow(id);
  buggies = buggies.filter((b) => b.id !== id);
}

export async function uploadBuggyImage(id: number, file: File): Promise<Buggy> {
  await sleep(200);
  const buggy = findOrThrow(id);
  // Object URLs survive until reload — enough visual feedback for the mock album.
  buggy.images.push(URL.createObjectURL(file));
  return clone(buggy);
}

export async function deleteBuggyImage(id: number, index: number): Promise<Buggy> {
  await sleep();
  const buggy = findOrThrow(id);
  if (index < 0 || index >= buggy.images.length) {
    throw new ApiError(404, "NOT_FOUND", "Afbeelding niet gevonden.");
  }
  buggy.images.splice(index, 1);
  return clone(buggy);
}

/** Used by the mock match endpoint; not part of the contract surface. */
export function allBuggies(): Buggy[] {
  return buggies.map(clone);
}
