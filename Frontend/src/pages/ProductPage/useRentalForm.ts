import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Buggy } from "@/api/types";
import { useCart } from "@/context/CartContext";
import { formatDateNl, minStartDate } from "@/lib/format";
import { contactErrors, rentalMonthOptions } from "@/lib/rental";

/**
 * State for the product page's reservation: contact details (shared by the whole cart)
 * in the middle column, rental period + buttons in the right column. Nothing is sent
 * to the API here; the cart page places the order.
 */
export function useRentalForm(buggy: Buggy, bufferDays: number) {
  const cart = useCart();
  const navigate = useNavigate();
  const inCart = cart.items.find((i) => i.buggyId === buggy.id);
  const minDate = minStartDate(bufferDays);
  const monthOptions = rentalMonthOptions(buggy.maxRentalMonths);
  const maxMonths = monthOptions[monthOptions.length - 1];

  const [startDate, setStartDate] = useState(inCart && inCart.startDate >= minDate ? inCart.startDate : "");
  const [months, setMonths] = useState(inCart && monthOptions.includes(inCart.months) ? inCart.months : maxMonths);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);

  function addToCart(goToCart: boolean) {
    const next = { ...contactErrors(cart.contact) };
    if (!startDate) next.startDate = "Kies een startdatum in de kalender";
    else if (startDate < minDate) next.startDate = `Kies een startdatum vanaf ${formatDateNl(minDate)}`;
    setErrors(next);
    if (Object.keys(next).length) return;

    cart.add({
      buggyId: buggy.id,
      name: buggy.name,
      brand: buggy.brand,
      image: buggy.images[0],
      pricePerDay: buggy.pricePerDay,
      maxRentalMonths: maxMonths,
      startDate,
      months,
    });
    if (goToCart) navigate("/winkelwagen");
    else setAdded(true);
  }

  return {
    buggy, minDate, monthOptions, startDate, months, errors, added, inCart: !!inCart,
    contact: cart.contact,
    setContact: (patch: Partial<typeof cart.contact>) => {
      cart.setContact(patch);
      setErrors((e) => Object.fromEntries(Object.entries(e).filter(([key]) => !(key in patch))));
    },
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
