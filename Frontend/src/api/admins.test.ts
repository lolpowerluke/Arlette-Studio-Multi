import { afterEach, describe, expect, it, vi } from "vitest";
import { createAdmin } from "./admins";
import { errorFields, errorMessage } from "@/lib/errors";

const input = { firstName: "Kiara", lastName: "Test", email: "kiara@example.com", password: "geheim123" };

const stubFetch = (status: number, body: unknown) => {
  const mock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
    async () => new Response(JSON.stringify(body), { status }),
  );
  vi.stubGlobal("fetch", mock);
  return mock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createAdmin()", () => {
  it("posts the names and password", async () => {
    const created = { id: 9, role: "admin", firstName: "Kiara", lastName: "Test" };
    const mock = stubFetch(201, created);
    await expect(createAdmin(input)).resolves.toEqual(created);
    expect(mock.mock.calls[0][0]).toMatch(/\/api\/admins$/);
    expect(mock.mock.calls[0][1]).toMatchObject({ method: "POST", credentials: "include" });
    expect(JSON.parse(mock.mock.calls[0][1]?.body as string)).toEqual(input);
  });

  it("exposes field errors and conflicts for the form", async () => {
    const fields = { password: "Wachtwoord is te lang" };
    stubFetch(400, { error: { code: "VALIDATION_ERROR", message: "Ongeldige invoer", fields } });
    expect(errorFields(await createAdmin(input).catch((e: unknown) => e))).toEqual(fields);

    stubFetch(409, { error: { code: "CONFLICT", message: "Dit e-mailadres is al in gebruik" } });
    expect(errorMessage(await createAdmin(input).catch((e: unknown) => e))).toBe("Dit e-mailadres is al in gebruik");
  });
});
