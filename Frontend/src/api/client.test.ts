import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, NetworkError, api, assetUrl, normalizeApiUrl } from "./client";

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

type FetchMock = ReturnType<typeof vi.fn<(input: string, init?: RequestInit) => Promise<Response>>>;

const okFetch = (): FetchMock => vi.fn(async () => jsonResponse(200, {}));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("api()", () => {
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
    const payload = { role: "admin", email: "arlette@example.com", password: "geheim" };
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

  it("throws a NetworkError when the server cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(api("/api/me")).rejects.toBeInstanceOf(NetworkError);
  });
});

describe("backend url", () => {
  it("normalizes what people type into VITE_API_URL", () => {
    expect(normalizeApiUrl(undefined)).toBe("");
    expect(normalizeApiUrl("  ")).toBe("");
    expect(normalizeApiUrl("https://api.example.test")).toBe("https://api.example.test");
    expect(normalizeApiUrl("https://api.example.test/")).toBe("https://api.example.test");
    expect(normalizeApiUrl("https://api.example.test/api/")).toBe("https://api.example.test");
  });

  it("leaves full image urls alone", () => {
    expect(assetUrl("https://cdn.example.test/a.jpg")).toBe("https://cdn.example.test/a.jpg");
    expect(assetUrl("/api/uploads/a.jpg")).toBe("/api/uploads/a.jpg");
  });
});
