import type {StaffRental} from "@/api/types";

/** Werkplaats search: every word must appear in the rental's babytheek, gemeente, family, contact or buggy. */
export function matchesRental(r: StaffRental, query: string): boolean {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    const text = [
        r.id, r.orderId, r.babytheek, r.municipality, r.contactName, r.phone, r.phone.replace(/\D/g, ""), r.email,
        r.buggy.id, r.buggy.name, r.buggy.code, r.buggy.zone,
    ].filter((v) => v != null && v !== "").join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
}
