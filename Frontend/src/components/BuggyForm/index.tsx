import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  createBuggy,
  deleteBuggy,
  deleteBuggyImage,
  getBuggyPassportUrl,
  updateBuggy,
  uploadBuggyImage,
} from "@/api";
import type { Buggy, BuggyFeature, BuggyInput, BuggyStatus } from "@/api/types";
import BackButton from "@/components/BackButton";
import BuggyFrame from "@/components/BuggyFrame";
import Container from "@/components/Container";
import FeatureCheckbox from "@/components/FeatureCheckbox";
import FormField from "@/components/FormField";
import ImageAlbum from "@/components/ImageAlbum";
import { errorFields, errorMessage } from "@/lib/errors";
import { featureLabels, statusLabels } from "@/lib/labels";
import s from "./style.module.css";

const STATUSES: BuggyStatus[] = [
  "beschikbaar",
  "uitgeleend",
  "te_herstellen",
  "in_reparatie",
];
const RENTAL_MONTHS = [1, 3, 6, 12];
const ALL_FEATURES = Object.keys(featureLabels) as BuggyFeature[];

const EMPTY_INPUT: BuggyInput = {
  name: "",
  brand: "",
  status: "beschikbaar",
  zone: "",
  maxWeightKg: 15,
  maxRentalMonths: 12,
  features: [],
  isNew: false,
};

interface Props {
  mode: "add" | "edit";
  /** Edit mode only: the buggy being edited (prefill + album + paspoort). */
  buggy?: Buggy;
  /** All buggies, to derive the brand dropdown options. */
  allBuggies?: Buggy[];
}

/**
 * One form for "Nieuwe buggy toevoegen" (add) and EditBuggy (edit).
 * Images can only be uploaded after the buggy exists, so in add mode the
 * album is read-only and images are managed on the edit page afterwards.
 */
export default function BuggyForm({ mode, buggy, allBuggies = [] }: Props) {
  const navigate = useNavigate();
  const [input, setInput] = useState<BuggyInput>(
    buggy ? { ...buggy } : EMPTY_INPUT,
  );
  const [images, setImages] = useState<string[]>(buggy?.images ?? []);
  const [customBrand, setCustomBrand] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const initialKey = buggy ? JSON.stringify({ ...buggy }) : JSON.stringify(EMPTY_INPUT);
  const dirty = JSON.stringify(input) !== initialKey;

  const set = (update: Partial<BuggyInput>): void => {
    setInput((prev) => ({ ...prev, ...update }));
    setSaved(false);
  };

  const toggleFeature = (feature: BuggyFeature, checked: boolean): void => {
    set({
      features: checked
        ? [...input.features, feature]
        : input.features.filter((f) => f !== feature),
    });
  };

  // Brand dropdown options: known brands from the data + current value.
  const brands = [...new Set(allBuggies.map((b) => b.brand))].sort();
  if (buggy && !brands.includes(buggy.brand)) brands.unshift(buggy.brand);

  const submit = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    setGeneralError(null);
    setFieldErrors({});
    setSaved(false);
    const payload: BuggyInput = { ...input };
    try {
      if (mode === "add") {
        const created = await createBuggy(payload);
        navigate(`/admin/buggies/${created.id}`);
        return;
      }
      const updated = await updateBuggy(buggy!.id, payload);
      setInput({ ...updated });
      setSaved(true);
    } catch (err) {
      setGeneralError(errorMessage(err));
      setFieldErrors(errorFields(err) ?? {});
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (file: File): Promise<void> => {
    if (!buggy) return;
    setGeneralError(null);
    try {
      const updated = await uploadBuggyImage(buggy.id, file);
      setImages(updated.images);
    } catch (err) {
      setGeneralError(errorMessage(err));
    }
  };

  const removeImage = async (index: number): Promise<void> => {
    if (!buggy) return;
    setGeneralError(null);
    try {
      const updated = await deleteBuggyImage(buggy.id, index);
      setImages(updated.images);
    } catch (err) {
      setGeneralError(errorMessage(err));
    }
  };

  const remove = async (): Promise<void> => {
    if (!buggy || !window.confirm(`Buggy "${buggy.name}" verwijderen?`)) return;
    try {
      await deleteBuggy(buggy.id);
      navigate("/admin/buggies");
    } catch (err) {
      setGeneralError(errorMessage(err));
    }
  };

  const cancel = (): void => {
    if (dirty && !window.confirm("Wijzigingen negeren?")) return;
    navigate("/admin/buggies");
  };

  return (
    <main>
      <Container>
        <div className={s.back}>
          <BackButton label="Terug naar overzicht" to="/admin/buggies" />
        </div>
        {mode === "add" ? <h1>Nieuwe buggy toevoegen</h1> : <h1>Buggy ID: {buggy?.code}</h1>}

        <form className={s.form} onSubmit={(e) => void submit(e)}>
        <div className={s.column}>
          <BuggyFrame src={images[0]} alt={input.name || "Buggy"} />
          {mode === "edit" && buggy ? (
            <ImageAlbum
              images={images}
              alt={input.name || "Buggy"}
              onUpload={(file) => void uploadImage(file)}
              onDelete={(index) => void removeImage(index)}
            />
          ) : (
            <p className={s.albumNote}>
              Afbeeldingen kun je toevoegen zodra de buggy is opgeslagen.
            </p>
          )}
          <fieldset className={s.section}>
            <legend>Max. Huurtijd</legend>
            <div className={s.pills}>
              {RENTAL_MONTHS.map((months) => (
                <label key={months} className={s.pill}>
                  <input
                    type="radio"
                    name="rentalMonths"
                    checked={input.maxRentalMonths === months}
                    onChange={() => set({ maxRentalMonths: months })}
                  />
                  <span>{months === 12 ? "1 jr." : `${months} ma.`}</span>
                </label>
              ))}
            </div>
            {fieldErrors.maxRentalMonths && (
              <p className={s.fieldError} role="alert">
                {fieldErrors.maxRentalMonths}
              </p>
            )}
          </fieldset>
        </div>

        <div className={s.column}>
          <FormField
            label="Buggy Naam"
            required
            value={input.name}
            error={fieldErrors.name}
            onChange={(e) => set({ name: e.target.value })}
          />
          <div className={s.field}>
            <label htmlFor="brand">Buggy Merk</label>
            {customBrand ? (
              <input
                id="brand"
                required
                placeholder="Eigen merk"
                value={input.brand}
                onChange={(e) => set({ brand: e.target.value })}
              />
            ) : (
              <select
                id="brand"
                required
                value={input.brand}
                onChange={(e) => {
                  if (e.target.value === "__custom__") {
                    setCustomBrand(true);
                    set({ brand: "" });
                  } else {
                    set({ brand: e.target.value });
                  }
                }}
              >
                <option value="" disabled>
                  Kies een merk…
                </option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
                <option value="__custom__">Anders…</option>
              </select>
            )}
            {fieldErrors.brand && (
              <p className={s.fieldError} role="alert">
                {fieldErrors.brand}
              </p>
            )}
          </div>
          <div className={s.field}>
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={input.status}
              onChange={(e) => set({ status: e.target.value as BuggyStatus })}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>
            {fieldErrors.status && (
              <p className={s.fieldError} role="alert">
                {fieldErrors.status}
              </p>
            )}
          </div>
          <FormField
            label="Zone"
            required
            placeholder="1A"
            value={input.zone}
            error={fieldErrors.zone}
            onChange={(e) => set({ zone: e.target.value })}
          />
          <FormField
            label="Max. Gewicht (kg)"
            type="number"
            min={1}
            required
            value={input.maxWeightKg}
            error={fieldErrors.maxWeightKg}
            onChange={(e) => set({ maxWeightKg: Number(e.target.value) })}
          />
        </div>

        <div className={s.column}>
          <fieldset className={s.section}>
            <legend>Kenmerken Buggy</legend>
            <div className={s.pills}>
              {ALL_FEATURES.map((feature) => (
                <FeatureCheckbox
                  key={feature}
                  chip
                  feature={feature}
                  checked={input.features.includes(feature)}
                  onChange={(checked) => toggleFeature(feature, checked)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset className={s.section}>
            <legend>Badge</legend>
          <div className={s.badgeRow} role="radiogroup" aria-label="Badge">
            <label>
              <input
                type="radio"
                name="isNew"
                checked={!input.isNew}
                onChange={() => set({ isNew: false })}
              />
              Pre-Loved
            </label>
            <label>
              <input
                type="radio"
                name="isNew"
                checked={input.isNew}
                onChange={() => set({ isNew: true })}
              />
              Nieuw!
            </label>
          </div>
          </fieldset>

          {generalError && (
            <p className={s.message} role="alert">
              {generalError}
            </p>
          )}
          {saved && !generalError && <p className={s.saved}>Opgeslagen.</p>}

          <div className={s.actions}>
            <button className={`btn ${s.action}`} type="submit" disabled={saving}>
              {saving ? "Bezig…" : mode === "add" ? "Buggy Toevoegen" : "Update Buggy"}
            </button>
            {mode === "edit" && buggy && (
              <button
                className={`btn btnOutline ${s.action}`}
                type="button"
                onClick={() => window.open(getBuggyPassportUrl(buggy.id), "_blank")}
              >
                Paspoort Printen
              </button>
            )}
            <button className={`btn btnOutline ${s.action}`} type="button" onClick={cancel}>
              Annuleren
            </button>
            {mode === "edit" && buggy && (
              <button className={s.delete} type="button" onClick={() => void remove()}>
                Verwijderen
              </button>
            )}
          </div>
        </div>
        </form>
      </Container>
    </main>
  );
}
