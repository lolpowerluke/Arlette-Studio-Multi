import { useId, type SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import Calendar from "@/components/Calendar";
import ErrorText from "@/components/ErrorText";
import { addMonths, formatDateNl } from "@/lib/format";
import { formatMonths } from "@/lib/rental";
import type { RentalForm } from "./useRentalForm";
import s from "./style.module.css";

/** "Huurperiode": duration, pickup calendar, buffer notice and the two add buttons. */
export function PeriodPanel({ form, bufferDays }: { form: RentalForm; bufferDays: number }) {
  const monthsId = useId();
  const monthsErrorId = useId();
  const { startDate, months, monthOptions, minDate, maxDate, errors, added } = form;
  const endDate = startDate ? addMonths(startDate, months) : "";

  function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    form.addToCart(true);
  }

  return (
    <form className={s.period} onSubmit={handleSubmit} noValidate>
      <h2>Huurperiode</h2>

      <div className={s.months}>
        <label htmlFor={monthsId}>Aantal maanden</label>
        <select
          id={monthsId}
          value={months}
          aria-invalid={!!errors.months || undefined}
          aria-describedby={errors.months ? monthsErrorId : undefined}
          onChange={(e) => form.setMonths(Number(e.target.value))}>
          {monthOptions.map((n) => (
            <option key={n} value={n}>{formatMonths(n)}</option>
          ))}
        </select>
      </div>
      <ErrorText className={s.formError} id={monthsErrorId}>{errors.months}</ErrorText>

      <div className={s.pickup}>
        <h3>Gewenste ophaaldatum</h3>
        <Calendar value={startDate} onChange={form.setStartDate} minDate={minDate} maxDate={maxDate} rangeEnd={endDate} />
      </div>
      <ErrorText className={s.formError}>{errors.startDate}</ErrorText>
      {startDate && (
        <p className={s.periodSummary}>
          Van {formatDateNl(startDate)} tot {formatDateNl(endDate)}
        </p>
      )}

      <p className={s.notice} role="note">
        <strong>Opgelet:</strong> U kunt alleen een startdatum kiezen die minstens {bufferDays}{" "}
        {bufferDays === 1 ? "dag" : "dagen"} na vandaag ligt. Deze marge zorgt ervoor dat alles soepel verloopt.
      </p>

      <div className={s.actions}>
        {/* Primary: straight to the cart. Secondary: keep browsing. */}
        <button className={`btn ${s.action}`} type="submit">
          Reserveer nu
        </button>
        <button className={`btn btnOutline ${s.action}`} type="button" onClick={() => form.addToCart(false)}>
          {form.inCart ? "Bijwerken in winkelwagen" : "Toevoegen aan winkelwagen"}
        </button>
      </div>
      {/* Live region stays in the DOM so the message is announced when it appears */}
      <div className={s.addedRegion} role="status">
        {added && (
          <p className={s.added}>
            Toegevoegd aan uw winkelwagen. <Link to="/winkelwagen">Bekijk winkelwagen</Link>
          </p>
        )}
      </div>
    </form>
  );
}
