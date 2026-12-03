import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, api, apiUrl } from "./client";

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

type FetchMock = ReturnType<typeof vi.fn<(input: string, init?: RequestInit) => Promise<Response>>>;

const okFetch = (): FetchMock => vi.fn(async () => jsonResponse(200, {}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("apiUrl()", () => {
  it("keeps paths relative when VITE_API_URL is empty", () => {
    vi.stubEnv("VITE_API_URL", "");
    expect(apiUrl("/api/me")).toBe("/api/me");
  });

  it("prefixes VITE_API_URL, ignoring a trailing slash", () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com/");
    expect(apiUrl("/api/uploads/a.jpg")).toBe("https://api.example.com/api/uploads/a.jpg");
  });

  it("leaves absolute URLs alone", () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com");
    expect(apiUrl("https://cdn.example.com/a.jpg")).toBe("https://cdn.example.com/a.jpg");
  });
});

describe("api()", () => {
  it("sends requests to VITE_API_URL", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com");
    const fetchMock = okFetch();
    vi.stubGlobal("fetch", fetchMock);
    await api("/api/me");
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.example.com/api/me");
  });

  it("returns the parsed resource on success", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse(200, { id: 1 })));
    await expect(api<{ id: number }>("/api/me")).resolves.toEqual({ id: 1 });
  });

  it("returns undefined on 204", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 204 })));
    await expect(api<void>("/api/logout", { method: "POST" })).resolves.toBeUndefined();
  });

  it("always sends credentials: include", async () => {
    const fetchMock = okFetch();
    vi.stubGlobal("fetch", fetchMock);
    await api("/api/me");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: "include" });
  });

  it("serializes a json body with the JSON content type", async () => {
    const fetchMock = okFetch();
    vi.stubGlobal("fetch", fetchMock);
    const payload = { role: "admin", name: "arlette", password: "geheim" };
    await api("/api/login", { method: "POST", json: payload });
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.headers).toMatchObject({ "Content-Type": "application/json" });
    expect(init.body).toBe(JSON.stringify(payload));
  });

  it("passes a FormData body through without forcing a JSON content type", async () => {
    const fetchMock = okFetch();
    vi.stubGlobal("fetch", fetchMock);
    const form = new FormData();
    await api("/api/buggies/1/images", { method: "POST", body: form });
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.body).toBe(form);
    expect(init.headers).toEqual({});
  });

  it("throws an ApiError carrying the contract error shape", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      jsonResponse(400, {
        error: {
          code: "VALIDATION_ERROR",
          message: "Ongeldig",
          fields: { email: "Ongeldig e-mailadres" },
        },
      })));
    const err = await api("/api/x").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Ongeldig",
      fields: { email: "Ongeldig e-mailadres" },
    });
  });

  it("falls back to INTERNAL when the error body is not the contract shape", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("oops", { status: 500 })));
    const err = (await api("/api/x").catch((e: unknown) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(500);
    expect(err.code).toBe("INTERNAL");
  });
});
