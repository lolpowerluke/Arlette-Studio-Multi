/** Simulated network latency for the mock api layer. */
export function sleep(ms = 120): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
