/** Human-readable message for any thrown error (ApiError included). */
export function errorMessage(err: unknown, fallback = "Er ging iets mis. Probeer het opnieuw."): string {
  return err instanceof Error ? err.message : fallback;
}
