import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Buggy, Settings } from "@/api/types";
import { useCart } from "@/context/CartContext";
import { formatDateNl } from "@/lib/format";
import { clampMonths, rentalMonthOptions, startDateRange } from "@/lib/rental";

/**
 * State for the product page's "Huurperiode": start date, months and the add buttons.
 * Nothing is sent to the API here; the customer's details are asked on the cart page,
 * which places the order.
 */
export function useRentalForm(buggy: Buggy, settings: Settings | null) {
  const cart = useCart();
  const navigate = useNavigate();
  const inCart = cart.items.find((i) => i.buggyId === buggy.id);
  const { min: minDate, max: maxDate } = startDateRange(settings);
  const inRange = (iso: string) => iso >= minDate && (!maxDate || iso <= maxDate);

  const [startDate, setStartDate] = useState(inCart && inRange(inCart.startDate) ? inCart.startDate : "");
  // The months the user asked for; shown clamped to what the chosen start date allows
  const [preferredMonths, setMonths] = useState(inCart?.months ?? buggy.maxRentalMonths);
  // Month lengths differ, so the options depend on the start date ("Max huurtermijn" is in days)
  const monthOptions = rentalMonthOptions(buggy.maxRentalMonths, startDate || minDate, settings?.maxRentalDays ?? Infinity);
  const months = clampMonths(preferredMonths, monthOptions);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);

  function addToCart(goToCart: boolean) {
    const next: Record<string, string> = {};
    if (!startDate) next.startDate = "Kies een startdatum in de kalender";
    else if (startDate < minDate) next.startDate = `Kies een startdatum vanaf ${formatDateNl(minDate)}`;
    else if (maxDate && startDate > maxDate) next.startDate = `Kies een startdatum tot ${formatDateNl(maxDate)}`;
    if (!months) next.months = "Deze buggy kan niet zo lang uitgeleend worden";
    setErrors(next);
    if (Object.keys(next).length) return;

    cart.add({
      buggyId: buggy.id,
      name: buggy.name,
      brand: buggy.brand,
      image: buggy.images[0],
      pricePerDay: buggy.pricePerDay ?? 0, // only a technieker gets none, and techniekers do not order
      maxRentalMonths: buggy.maxRentalMonths,
      startDate,
      months,
    });
    if (goToCart) navigate("/winkelwagen");
    else setAdded(true);
  }

  return {
    buggy, minDate, maxDate, monthOptions, startDate, months, errors, added, inCart: !!inCart,
    setStartDate: (iso: string) => {
      setStartDate(iso);
      setAdded(false);
      setErrors((e) => Object.fromEntries(Object.entries(e).filter(([key]) => key !== "startDate")));
    },
    setMonths: (n: number) => { setMonths(n); setAdded(false); },
    addToCart,
  };
}

export type RentalForm = ReturnType<typeof useRentalForm>;
