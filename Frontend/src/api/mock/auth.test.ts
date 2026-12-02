import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/client";
import { login, logout, getMe } from "./auth";
import { mockVolunteers } from "./data";

describe("mock auth", () => {
  it("logs a volunteer in by code and exposes the session via getMe", async () => {
    const expected = mockVolunteers[0];
    const user = await login({ role: "vrijwilliger", code: expected.code });
    expect(user).toMatchObject({ role: "vrijwilliger", firstName: expected.firstName });
    await expect(getMe()).resolves.toMatchObject({ role: "vrijwilliger" });
    await logout();
    await expect(getMe()).rejects.toMatchObject({ status: 401 });
  });

  it("rejects an unknown volunteer code with a 401 contract error", async () => {
    const err = await login({ role: "vrijwilliger", code: "000000" }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 401, code: "UNAUTHENTICATED" });
  });

  it("logs an admin in with name and password", async () => {
    const user = await login({ role: "admin", name: "arlette", password: "geheim" });
    expect(user).toMatchObject({ role: "admin", firstName: "Gwen" });
    await expect(getMe()).resolves.toMatchObject({ role: "admin" });
    await logout();
  });

  it("rejects an empty admin login", async () => {
    await expect(login({ role: "admin", name: "", password: "" })).rejects.toMatchObject({
      status: 401,
    });
  });
});
