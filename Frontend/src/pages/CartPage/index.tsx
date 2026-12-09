import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createOrder, getSettings } from "@/api";
import BackButton from "@/components/BackButton";
import BuggyFrame from "@/components/BuggyFrame";
import Container from "@/components/Container";
import FormField from "@/components/FormField";
import { useCart, type CartItem } from "@/context/CartContext";
import { useApi } from "@/hooks/useApi";
import { errorFields, errorMessage } from "@/lib/errors";
import { addMonths, formatDateNl, formatEuros, minStartDate } from "@/lib/format";
import { formatRentalMonths } from "@/lib/labels";
import { contactErrors, formatMonths, rentalMonthOptions, rentalPrice } from "@/lib/rental";
import s from "./style.module.css";

/** "Winkelwagen": the volunteer's list; places one reservation for every buggy in it. */
export default function CartPage() {
  const cart = useCart();
  const navigate = useNavigate();
  const { data: settings } = useApi(getSettings, []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const minDate = minStartDate(settings?.bufferDays ?? 0);
  const prices = cart.items.map((item) => rentalPrice(item.pricePerDay, item.startDate, item.months));
  const total = prices.reduce((sum, p) => sum + p.total, 0);

  function setContact(patch: Partial<typeof cart.contact>) {
    cart.setContact(patch);
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([key]) => !(key in patch))));
  }

  async function handleSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Record<string, string> = { ...contactErrors(cart.contact) };
    cart.items.forEach((item, i) => {
      if (item.startDate < minDate) next[`items.${i}.startDate`] = `Kies een startdatum vanaf ${formatDateNl(minDate)}`;
    });
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const order = await createOrder({
        ...cart.contact,
        items: cart.items.map(({ buggyId, startDate, months }) => ({ buggyId, startDate, months })),
      });
      const names = Object.fromEntries(cart.items.map((i) => [i.buggyId, i.name]));
      cart.clear();
      navigate("/winkelwagen/bevestiging", { state: { order, names } });
    } catch (err) {
      const fields = errorFields(err);
      if (fields) {
        setErrors(fields);
      } else {
        navigate("/winkelwagen/bevestiging", { state: { error: errorMessage(err) } });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Container>
      <div className={s.page}>
        <BackButton label="Terug" />
        <h1>Winkelwagen</h1>

        {cart.items.length === 0 ? (
          <div className={s.empty}>
            <p>Je lijst is leeg.</p>
            <Link className="btn" to="/catalogus">Naar catalogus</Link>
          </div>
        ) : (
          <form className={s.layout} onSubmit={handleSubmit} noValidate>
            <ul className={s.items}>
              {cart.items.map((item, i) => (
                <CartRow
                  key={item.buggyId}
                  item={item}
                  total={prices[i].total}
                  minDate={minDate}
                  errors={{
                    buggy: errors[`items.${i}.buggyId`],
                    startDate: errors[`items.${i}.startDate`],
                    months: errors[`items.${i}.months`],
                  }}
                />
              ))}
            </ul>

            <section className={s.summary} aria-label="Overzicht">
              <h2>Overzicht</h2>
              <p><strong>Totaal artikelen ({cart.items.length}): €{formatEuros(total)}</strong></p>
              <ul className={s.periods}>
                {cart.items.map((item, i) => (
                  <li key={item.buggyId}>
                    {item.name}: €{formatEuros(item.pricePerDay)} x {prices[i].days} dagen
                  </li>
                ))}
              </ul>
              <hr />
              {/* TODO(pricing): estimate until the backend formula exists, see Backend/TASKS.md */}
              <p><strong>Geschatte totaalprijs: €{formatEuros(total)}</strong></p>

              <div className={s.contact}>
                <h3>Gegevens klant</h3>
                <p className={s.hint}>Verplicht om te reserveren. De bevestiging gaat naar dit e-mailadres.</p>
                <FormField
                  label="Contactnaam"
                  name="contactName"
                  autoComplete="name"
                  required
                  value={cart.contact.contactName}
                  error={errors.contactName}
                  onChange={(e) => setContact({ contactName: e.target.value })}
                />
                <FormField
                  label="E-mail"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={cart.contact.email}
                  error={errors.email}
                  onChange={(e) => setContact({ email: e.target.value })}
                />
                <FormField
                  label="Telefoonnummer"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={cart.contact.phone}
                  error={errors.phone}
                  onChange={(e) => setContact({ phone: e.target.value })}
                />
              </div>

              {errors.items && <p className={s.error} role="alert">{errors.items}</p>}
              <button className={`btn ${s.submit}`} type="submit" disabled={submitting}>
                {submitting ? "Versturen…" : "Reservering plaatsen"}
              </button>
            </section>
          </form>
        )}
      </div>
    </Container>
  );
}

interface RowProps {
  item: CartItem;
  total: number;
  minDate: string;
  errors: { buggy?: string; startDate?: string; months?: string };
}

function CartRow({ item, total, minDate, errors }: RowProps) {
  const { updateItem, remove } = useCart();

  return (
    <li className={s.card}>
      <div className={s.thumb}>
        <BuggyFrame src={item.image} alt={item.name} />
      </div>
      <div className={s.body}>
        <div className={s.cardHead}>
          <div>
            <h2><Link to={`/buggy/${item.buggyId}`}>{item.name}</Link></h2>
            <p>{item.brand}</p>
          </div>
          <button
            type="button"
            className={s.remove}
            onClick={() => remove(item.buggyId)}
            aria-label={`${item.name} verwijderen uit je lijst`}
          >
            ✕
          </button>
        </div>
        <p className={s.price}>Totaal €{formatEuros(total)}</p>
        {errors.buggy && <p className={s.error} role="alert">{errors.buggy}</p>}

        <dl className={s.meta}>
          <div>
            <dt>Max uitleentijd:</dt>
            <dd>{formatRentalMonths(item.maxRentalMonths).replace(/^Tot /, "")}</dd>
          </div>
          <div>
            <dt>Ophaalbaar:</dt>
            <dd>
              <input
                type="date"
                aria-label={`Startdatum ${item.name}`}
                min={minDate}
                value={item.startDate}
                aria-invalid={errors.startDate ? true : undefined}
                onChange={(e) => e.target.value && updateItem(item.buggyId, { startDate: e.target.value })}
              />
            </dd>
          </div>
          <div>
            <dt>Periode:</dt>
            <dd>
              <select
                aria-label={`Huurperiode ${item.name}`}
                value={item.months}
                aria-invalid={errors.months ? true : undefined}
                onChange={(e) => updateItem(item.buggyId, { months: Number(e.target.value) })}
              >
                {rentalMonthOptions(item.maxRentalMonths).map((n) => (
                  <option key={n} value={n}>{formatMonths(n)}</option>
                ))}
              </select>
              <span className={s.until}>tot {formatDateNl(addMonths(item.startDate, item.months))}</span>
            </dd>
          </div>
        </dl>
        {errors.startDate && <p className={s.error} role="alert">{errors.startDate}</p>}
        {errors.months && <p className={s.error} role="alert">{errors.months}</p>}
      </div>
    </li>
  );
}
