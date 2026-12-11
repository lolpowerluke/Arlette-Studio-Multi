// Formatting helpers for contract data (dates, money).

/** A local Date as YYYY-MM-DD. */
export function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Today (local time) as YYYY-MM-DD. */
export function todayIso(): string {
  return toIsoDate(new Date());
}

/**
 * Today + bufferDays, as YYYY-MM-DD (local time): the earliest start date.
 * The backend checks the same rule in UTC; in Belgium local is never behind UTC,
 * so a date allowed here is always allowed there.
 */
export function minStartDate(bufferDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + Math.max(0, bufferDays));
  return toIsoDate(d);
}

const parts = (iso: string) => iso.split("-").map(Number) as [number, number, number];

/** YYYY-MM-DD + n months, clamped to the month's last day (31 jan + 1 = 28/29 feb). Same as the backend. */
export function addMonths(iso: string, months: number): string {
  const [y, m, d] = parts(iso);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10);
}

/** Whole days from a to b (YYYY-MM-DD); negative when b is earlier. */
export function daysBetween(a: string, b: string): number {
  const [ya, ma, da] = parts(a);
  const [yb, mb, db] = parts(b);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86_400_000);
}

/** "2026-01-16" -> "16 jan. 2026" */
export function formatDateNl(iso: string): string {
  const [y, m, d] = parts(iso);
  return new Date(y, m - 1, d).toLocaleDateString("nl-BE", { day: "numeric", month: "short", year: "numeric" });
}

/** Euros with sign and comma: 15 -> "€15", 15.6 -> "€15,60" (whole euros drop the decimals, else always 2). */
export function formatEuros(amount: number): string {
  const cents = Math.round(amount * 100);
  return cents % 100 === 0 ? `€${cents / 100}` : `€${(cents / 100).toFixed(2).replace(".", ",")}`;
}

const PHONE_GROUPS = [2, 3, 2, 2, 2];

/** Formats as "+yy xxx xx xx xx"; a leading 0 becomes +32. */
export function formatPhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (!raw.trim().startsWith("+") && digits.startsWith("0")) digits = `32${digits.slice(1)}`;
  digits = digits.slice(0, 11);
  if (!digits) return "";
  const parts: string[] = [];
  let i = 0;
  for (const size of PHONE_GROUPS) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + size));
    i += size;
  }
  return `+${parts.join(" ")}`;
}
