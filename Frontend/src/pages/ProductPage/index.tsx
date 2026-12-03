import { useParams } from "react-router-dom";
import { getBuggy, getRelatedBuggies, getSettings } from "@/api";
import BuggyCard from "@/components/BuggyCard";
import BuggyFrame from "@/components/BuggyFrame";
import BackButton from "@/components/BackButton";
import Container from "@/components/Container";
import ImageAlbum from "@/components/ImageAlbum";
import RentalForm from "./RentalForm";
import { useApi } from "@/hooks/useApi";
import { featureLabels, formatRentalMonths, statusChipClass, statusLabels } from "@/lib/labels";
import s from "./style.module.css";

export default function ProductPage() {
  const { id } = useParams();
  const buggyId = Number(id);
  const valid = Number.isInteger(buggyId) && buggyId > 0;

  const { data: buggy, error, loading } = useApi(
    () =>
      valid
        ? getBuggy(buggyId)
        : Promise.reject(new Error("Ongeldige buggy.")),
    [buggyId, valid],
  );
  const { data: related } = useApi(
    () => (valid ? getRelatedBuggies(buggyId) : Promise.resolve([])),
    [buggyId, valid],
  );
  const { data: settings } = useApi(getSettings, []);

  if (loading || !buggy) {
    return (
      <main>
        <Container>
          <BackButton to="/catalogus" label="Terug naar overzicht" />
          <p className={s.message} role={error ? "alert" : undefined}>
            {error ?? "Buggy laden…"}
          </p>
        </Container>
      </main>
    );
  }

  const bufferDays = settings?.bufferDays ?? 0;

  return (
    <main>
      <Container>
        <div className={s.back}>
          <BackButton to="/catalogus" label="Terug naar overzicht" />
        </div>

        <div className={s.layout}>
          <section className={s.details} aria-label={`${buggy.name} details`}>
            <BuggyFrame src={buggy.images[0]} alt={buggy.name} />
            {buggy.images.length > 1 && <ImageAlbum images={buggy.images.slice(1)} alt={buggy.name} />}
            {settings && (
              <p className={s.notice} role="note">
                <strong>Opgelet:</strong> U kunt alleen een startdatum kiezen die {bufferDays} dagen
                vanaf vandaag ligt. Deze marge zorgt ervoor dat alles soepel verloopt.
              </p>
            )}
            <dl className={s.specs}>
              <div>
                <dt>Max Gewicht:</dt>
                <dd>{buggy.maxWeightKg}kg</dd>
              </div>
              <div>
                <dt>Max Huurtijd:</dt>
                <dd>{formatRentalMonths(buggy.maxRentalMonths)}</dd>
              </div>
              <div>
                <dt>Zone:</dt>
                <dd>{buggy.zone}</dd>
              </div>
            </dl>
          </section>

          <section className={s.rental} aria-label="Reserveer deze buggy">
            <header className={s.title}>
              <h1>{buggy.name}</h1>
              <p>{buggy.brand}</p>
              {buggy.status !== "beschikbaar" && (
                <span className={`chip ${statusChipClass[buggy.status]}`}>
                  {statusLabels[buggy.status]}
                </span>
              )}
            </header>
            {settings ? (
              <RentalForm buggyId={buggy.id} buggyName={buggy.name} bufferDays={bufferDays} />
            ) : (
              <p className={s.message}>Instellingen laden…</p>
            )}
          </section>

          {buggy.features.length > 0 && (
            <section className={s.features}>
              <h2>Kenmerken Buggy</h2>
              <ul>
                {buggy.features.map((feature) => (
                  <li key={feature}>{featureLabels[feature]}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </Container>

      {related && related.length > 0 && (
        <section className={s.related} aria-label="Zie ook">
          <Container>
            <h2>Zie ook</h2>
            <div className="cardGrid">
              {related.map((other) => <BuggyCard key={other.id} buggy={other} />)}
            </div>
          </Container>
        </section>
      )}
    </main>
  );
}
