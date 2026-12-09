import { useId, type SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import Calendar from "@/components/Calendar";
import { addMonths, formatDateNl } from "@/lib/format";
import { formatMonths } from "@/lib/rental";
import type { RentalForm } from "./useRentalForm";
import s from "./style.module.css";

/** "Huurperiode": calendar, duration and the two add buttons. */
export function PeriodPanel({ form }: { form: RentalForm }) {
  const monthsId = useId();
  const { startDate, months, monthOptions, minDate, errors, added } = form;
  const endDate = startDate ? addMonths(startDate, months) : "";

  function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    form.addToCart(false);
  }

  return (
    <form className={s.period} onSubmit={handleSubmit} noValidate>
      <h2>Huurperiode</h2>
      <Calendar value={startDate} onChange={form.setStartDate} minDate={minDate} rangeEnd={endDate} />
      {errors.startDate && <p className={s.formError} role="alert">{errors.startDate}</p>}

      <div className={s.months}>
        <label htmlFor={monthsId}>Aantal maanden</label>
        <select id={monthsId} value={months} onChange={(e) => form.setMonths(Number(e.target.value))}>
          {monthOptions.map((n) => (
            <option key={n} value={n}>{formatMonths(n)}</option>
          ))}
        </select>
      </div>
      {startDate && (
        <p className={s.periodSummary}>
          Van {formatDateNl(startDate)} tot {formatDateNl(endDate)}
        </p>
      )}

      <div className={s.actions}>
        <button className={`btn ${s.action}`} type="submit">
          {form.inCart ? "Bijwerken in mijn lijst" : "Toevoegen aan mijn lijst"}
        </button>
        <button className={`btn btnOutline ${s.action}`} type="button" onClick={() => form.addToCart(true)}>
          Reserveer Nu
        </button>
      </div>
      {added && (
        <p className={s.added} role="status">
          Toegevoegd aan je lijst. <Link to="/winkelwagen">Bekijk lijst</Link>
        </p>
      )}
    </form>
  );
}
