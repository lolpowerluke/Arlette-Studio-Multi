import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "./client";
import { createVolunteer, uploadVolunteerPhoto } from "./volunteers";
import { errorFields, errorMessage } from "@/lib/errors";

const stubFetch = (status: number, body: unknown) => {
  const mock = vi.fn<(input: string, init?: RequestInit) => Promise<Response>>(
    async () => new Response(JSON.stringify(body), { status }),
  );
  vi.stubGlobal("fetch", mock);
  return mock;
};

const sentBody = (mock: ReturnType<typeof stubFetch>): unknown =>
  JSON.parse(mock.mock.calls[0][1]?.body as string);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("createVolunteer()", () => {
  it("posts without a code and returns the generated one", async () => {
    const created = { id: 7, firstName: "Jan", lastName: "Allen", code: "075647", municipality: "", photo: null };
    const mock = stubFetch(201, created);
    await expect(createVolunteer({ firstName: "Jan", lastName: "Allen" })).resolves.toEqual(created);
    expect(mock.mock.calls[0][0]).toMatch(/\/api\/volunteers$/);
    expect(mock.mock.calls[0][1]).toMatchObject({ method: "POST", credentials: "include" });
    expect(sentBody(mock)).toEqual({ firstName: "Jan", lastName: "Allen" });
  });

  it("sends a chosen code as a string with leading zeros", async () => {
    const input = { firstName: "Jan", lastName: "Allen", code: "000042" };
    const mock = stubFetch(201, { id: 8, ...input });
    await createVolunteer(input);
    expect(sentBody(mock)).toEqual(input);
  });

  it("exposes field errors for the form", async () => {
    const fields = { firstName: "Naam is verplicht" };
    stubFetch(400, { error: { code: "VALIDATION_ERROR", message: "Ongeldige invoer", fields } });
    const err: unknown = await createVolunteer({ firstName: "", lastName: "Allen" }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(errorFields(err)).toEqual(fields);
  });

  it("exposes the message when the code is taken", async () => {
    stubFetch(409, { error: { code: "CONFLICT", message: "Deze code is al in gebruik" } });
    const err: unknown = await createVolunteer({ firstName: "Jan", lastName: "Allen", code: "075647" }).catch(
      (e: unknown) => e,
    );
    expect(err).toMatchObject({ status: 409, code: "CONFLICT" });
    expect(errorMessage(err)).toBe("Deze code is al in gebruik");
  });
});

describe("uploadVolunteerPhoto()", () => {
  it("sends the file as multipart field image", async () => {
    const mock = stubFetch(200, {});
    const file = new File(["x"], "a.png", { type: "image/png" });
    await uploadVolunteerPhoto(7, file);
    expect(mock.mock.calls[0][0]).toMatch(/\/api\/volunteers\/7\/photo$/);
    expect((mock.mock.calls[0][1]?.body as FormData).get("image")).toBeInstanceOf(File);
  });
});
