/** Human-readable message for any thrown error (ApiError included). */
export function errorMessage(err: unknown, fallback = "Er ging iets mis. Probeer het opnieuw."): string {
  return err instanceof Error ? err.message : fallback;
}

/** Contract `error.fields` map (ApiError only), or null for any other error. */
export function errorFields(err: unknown): Record<string, string> | null {
  return err instanceof Error && "fields" in err && typeof err.fields === "object"
    ? (err.fields as Record<string, string>)
    : null;
}
