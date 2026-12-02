// Formatting helpers for contract data (dates, money).

/** Today + bufferDays, as YYYY-MM-DD (local time) — the rental form's `min`. */
export function minStartDate(bufferDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + Math.max(0, bufferDays));
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Euros with 2 decimals, comma separator: 15.6 -> "15,60" (no sign). */
export function formatEuros(amount: number): string {
  return amount.toFixed(2).replace(".", ",");
}
