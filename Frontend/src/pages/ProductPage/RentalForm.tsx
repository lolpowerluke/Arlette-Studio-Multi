import { useState, type SyntheticEvent } from "react";
import { ApiError } from "@/api/client";
import { createRental } from "@/api";
import type { Rental, RentalRequest } from "@/api/types";
import FormField from "@/components/FormField";
import BackButton from "@/components/BackButton";
import { minStartDate } from "@/lib/format";
import { errorMessage } from "@/lib/errors";
import s from "./style.module.css";

interface Props {
  buggyId: number;
  buggyName: string;
  bufferDays: number;
}

/** Rental form (Contactnaam, E-mail, Telefoonnummer, Gewenste Startdatum). */
export default function RentalForm({ buggyId, buggyName, bufferDays }: Props) {
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [startDate, setStartDate] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [rental, setRental] = useState<Rental | null>(null);

  const minDate = minStartDate(bufferDays);

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setGeneralError(null);
    setFieldErrors({});
    try {
      const request: RentalRequest = { buggyId, contactName, email, phone, startDate };
      setRental(await createRental(request));
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setFieldErrors(err.fields);
      } else {
        setGeneralError(errorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (rental) {
    return (
      <div className={s.success} role="status">
        <h3>Aanvraag verstuurd!</h3>
        <p>
          Je aanvraag voor <strong>{buggyName}</strong> vanaf {rental.startDate} is ontvangen
          (aanvraag nr. {rental.id}). We nemen snel contact met je op.
        </p>
        <BackButton to="/catalogus" label="Terug naar overzicht" />
      </div>
    );
  }

  return (
    <form className={s.rentalForm} onSubmit={handleSubmit}>
      <h3>Buggy huren</h3>
      <p className={s.bufferInfo}>Huidige Buffer: {bufferDays} dagen</p>
      <p className={s.bufferWarning} role="note">
        Opgelet: een buggy kan pas {bufferDays} dagen na je aanvraag opgehaald worden.
      </p>

      <FormField
        label="Contactnaam"
        name="contactName"
        required
        value={contactName}
        error={fieldErrors.contactName}
        onChange={(e) => setContactName(e.target.value)}
      />
      <FormField
        label="E-mail"
        name="email"
        type="email"
        required
        value={email}
        error={fieldErrors.email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <FormField
        label="Telefoonnummer"
        name="phone"
        type="tel"
        required
        value={phone}
        error={fieldErrors.phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <FormField
        label="Gewenste Startdatum"
        name="startDate"
        type="date"
        required
        min={minDate}
        value={startDate}
        error={fieldErrors.startDate}
        onChange={(e) => setStartDate(e.target.value)}
      />

      {generalError && <p className={s.formError} role="alert">{generalError}</p>}

      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Versturen…" : "Aanvragen"}
      </button>
    </form>
  );
}
