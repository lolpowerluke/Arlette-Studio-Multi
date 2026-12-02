import { ApiError } from "@/api/client";
import type { Volunteer, VolunteerInput } from "@/api/types";
import { mockVolunteers } from "./data";

const sleep = (ms = 120): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

let volunteers: Volunteer[] = mockVolunteers.map((v) => ({ ...v }));
let nextId = 100;

function findOrThrow(id: number): Volunteer {
  const volunteer = volunteers.find((v) => v.id === id);
  if (!volunteer) throw new ApiError(404, "NOT_FOUND", "Vrijwilliger niet gevonden.");
  return volunteer;
}

export async function getVolunteers(): Promise<Volunteer[]> {
  await sleep();
  return volunteers.map((v) => ({ ...v }));
}

export async function createVolunteer(input: VolunteerInput): Promise<Volunteer> {
  await sleep();
  const code =
    input.code ??
    String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0");
  const volunteer: Volunteer = {
    id: nextId++,
    firstName: input.firstName,
    lastName: input.lastName,
    code,
  };
  volunteers.push(volunteer);
  return { ...volunteer };
}

export async function updateVolunteer(id: number, input: VolunteerInput): Promise<Volunteer> {
  await sleep();
  const volunteer = findOrThrow(id);
  volunteer.firstName = input.firstName;
  volunteer.lastName = input.lastName;
  if (input.code !== undefined) volunteer.code = input.code;
  return { ...volunteer };
}

export async function deleteVolunteer(id: number): Promise<void> {
  await sleep();
  findOrThrow(id);
  volunteers = volunteers.filter((v) => v.id !== id);
}
