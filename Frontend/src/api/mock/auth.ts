import { ApiError } from "@/api/client";
import type { LoginBody, User } from "@/api/types";
import { mockVolunteers } from "./data";

// In-memory session so getMe works after a mock login, like the real cookie flow.
let session: User | null = null;
let nextUserId = 100;

const sleep = (ms = 120): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

// Dev test account (see the hint on LoginPage). The mock accepts any non-empty
// name/password so you can also type something else while testing.
const MOCK_ADMIN = { name: "arlette", password: "arlette", firstName: "Gwen" };

export async function login(body: LoginBody): Promise<User> {
  await sleep();

  if (body.role === "admin") {
    // Permissive in mock mode: any non-empty credentials log in as admin "Gwen".
    if (!body.name.trim() || !body.password) {
      throw new ApiError(401, "UNAUTHENTICATED", "Onjuiste naam of wachtwoord.");
    }
    session = {
      id: nextUserId++,
      role: "admin",
      firstName: MOCK_ADMIN.firstName,
      lastName: "",
    };
    return { ...session };
  }

  const volunteer = mockVolunteers.find((v) => v.code === body.code);
  if (!volunteer) {
    throw new ApiError(401, "UNAUTHENTICATED", "Onjuiste code.");
  }
  session = {
    id: volunteer.id,
    role: "vrijwilliger",
    firstName: volunteer.firstName,
    lastName: volunteer.lastName,
  };
  return { ...session };
}

export async function logout(): Promise<void> {
  await sleep(60);
  session = null;
}

export async function getMe(): Promise<User> {
  await sleep(60);
  if (!session) {
    throw new ApiError(401, "UNAUTHENTICATED", "Niet ingelogd.");
  }
  return { ...session };
}
