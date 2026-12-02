import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/client";
import { errorFields, errorMessage } from "./errors";

describe("errorMessage", () => {
  it("uses the Error message when available", () => {
    expect(errorMessage(new ApiError(400, "VALIDATION_ERROR", "Ongeldig"))).toBe("Ongeldig");
  });

  it("falls back for non-Error throws", () => {
    expect(errorMessage("boom")).toBe("Er ging iets mis. Probeer het opnieuw.");
  });
});

describe("errorFields", () => {
  it("returns the contract fields map from an ApiError", () => {
    const err = new ApiError(400, "VALIDATION_ERROR", "Ongeldig", {
      email: "Ongeldig e-mailadres",
    });
    expect(errorFields(err)).toEqual({ email: "Ongeldig e-mailadres" });
  });

  it("returns null without fields or for other errors", () => {
    expect(errorFields(new ApiError(401, "UNAUTHENTICATED", "Nee"))).toBeNull();
    expect(errorFields(new Error("boom"))).toBeNull();
    expect(errorFields(undefined)).toBeNull();
  });
});
