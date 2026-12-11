import { useRef, useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { assetUrl } from "@/api/client";
import {
  createBrand,
  createBuggy,
  deleteBuggy,
  deleteBuggyImage,
  getBrands,
  getBuggyTypes,
  getFeatures,
  getSettings,
  updateBuggy,
  uploadBuggyImage,
} from "@/api";
import type {
  Buggy,
  BuggyColor,
  BuggyInput,
  BuggyStatus,
  FeatureId,
  SeatType,
} from "@/api/types";
import BackButton from "@/components/BackButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import Container from "@/components/Container";
import FeatureCheckbox from "@/components/FeatureCheckbox";
import FormField from "@/components/FormField";
import Modal from "@/components/Modal";
import { useApi } from "@/hooks/useApi";
import { useAuth } from "@/context/AuthContext";
import { errorFields, errorMessage } from "@/lib/errors";
import { matchesBuggyText } from "@/lib/search";
import {
  colorLabels,
  formatWeight,
  MANUAL_STATUSES,
  seatTypeLabels,
  statusLabels,
  typeLabel,
  WEIGHT_OPTIONS,
} from "@/lib/labels";
import s from "./style.module.css";

// const RENTAL_MONTHS = [1, 3, 6, 12];
const COLORS = Object.keys(colorLabels) as BuggyColor[];
const SEAT_TYPES = Object.keys(seatTypeLabels) as SeatType[];
// Extra photo slots next to the main photo
const SLOTS = 5;

const EMPTY_INPUT: BuggyInput = {
  intakeId: "",
  name: "",
  type: "plooibuggy",
  brand: "",
  model: "",
  color: null,
  seatType: null,
  status: "intake",
  zone: "",
  maxWeightKg: 15,
  maxRentalMonths: 12,
  features: [],
  compatibleWith: [],
  pricePerDay: 0,
  description: "",
  isNew: false,
};

/** The editable part of a buggy, in EMPTY_INPUT's key order (so dirty-checking is stable). */
function toInput(buggy: Buggy): BuggyInput {
  return Object.fromEntries(
    Object.keys(EMPTY_INPUT).map((key) => [key, buggy[key as keyof BuggyInput]]),
  ) as unknown as BuggyInput;
}

const describeBuggy = (b: Buggy): string =>
  [b.name, [b.brand, b.model].filter(Boolean).join(" "), typeLabel(b.type)].filter(Boolean).join(" · ");

interface Props {
  mode: "add" | "edit";
  /** Edit mode only: the buggy being edited (prefill + album + paspoort). */
  buggy?: Buggy;
  /** All buggies, for the "Past met" checklist. */
  allBuggies?: Buggy[];
  /** Edit mode: called after a save, so the page can reload allBuggies (their "past met" lists change too). */
  onSaved?: () => void;
}

/**
 * One form for "Nieuwe buggy toevoegen" (add) and EditBuggy (edit).
 * Images can only be uploaded after the buggy exists, so in add mode the
 * album is read-only and images are managed on the edit page afterwards.
 */
export default function BuggyForm({ mode, buggy, allBuggies = [], onSaved }: Props) {
  const navigate = useNavigate();
  // A technieker can't set prices, add brands or delete buggies (the backend enforces it too)
  const isAdmin = useAuth().user?.role === "admin";
  const [input, setInput] = useState<BuggyInput>(
    buggy ? toInput(buggy) : EMPTY_INPUT,
  );
  const { data: brandList } = useApi(getBrands, []);
  const { data: typeList } = useApi(getBuggyTypes, []);
  const { data: featureList } = useApi(getFeatures, []);
  const { data: settings } = useApi(getSettings, []);
  const [addedBrands, setAddedBrands] = useState<string[]>([]);
  const [newBrand, setNewBrand] = useState("");
  const [brandError, setBrandError] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>(buggy?.images ?? []);
  const [customBrand, setCustomBrand] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [compatibleQuery, setCompatibleQuery] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  // A new buggy starts at the global minimum price, once the settings are in.
  const minimumPrice = settings?.minimumPrice ?? 0;
  const emptyInput = { ...EMPTY_INPUT, pricePerDay: minimumPrice };
  const [prevMinimum, setPrevMinimum] = useState(0);
  if (!buggy && minimumPrice !== prevMinimum) {
    setPrevMinimum(minimumPrice);
    // Only replace the default; keep a price the admin already typed.
    if (input.pricePerDay === prevMinimum) setInput({ ...input, pricePerDay: minimumPrice });
  }

  const initialKey = JSON.stringify(buggy ? toInput(buggy) : emptyInput);
  const dirty = JSON.stringify(input) !== initialKey;

  const set = (update: Partial<BuggyInput>): void => {
    setInput((prev) => ({ ...prev, ...update }));
    setSaved(false);
  };

  // Sorted ids, like the backend returns them, so saving an unchanged form is not "dirty".
  const toggleFeature = (id: FeatureId, checked: boolean): void => {
    set({
      features: checked
        ? [...input.features, id].sort((a, b) => a - b)
        : input.features.filter((other) => other !== id),
    });
  };

  const toggleCompatible = (id: number, checked: boolean): void => {
    set({
      compatibleWith: checked
        ? [...input.compatibleWith, id]
        : input.compatibleWith.filter((other) => other !== id),
    });
  };

  // Brand dropdown: the admin-managed list (+ brands added here, + the current value).
  const brands = [...new Set([...(brandList ?? []).map((b) => b.name), ...addedBrands])].sort(
    (a, b) => a.localeCompare(b, "nl"),
  );
  if (input.brand && !brands.includes(input.brand)) brands.unshift(input.brand);

  // Type dropdown: the admin-managed list (GET /api/buggy-types), + the current value.
  const types = (typeList ?? []).map((t) => t.name);
  if (input.type && !types.includes(input.type)) types.unshift(input.type);

  const addBrand = async (): Promise<void> => {
    setBrandError(null);
    try {
      const created = await createBrand(newBrand);
      setAddedBrands((prev) => [...prev, created.name]);
      set({ brand: created.name });
      setNewBrand("");
      setCustomBrand(false);
    } catch (err) {
      setBrandError(errorFields(err)?.name ?? errorMessage(err));
    }
  };

  const weights = WEIGHT_OPTIONS.includes(input.maxWeightKg)
    ? WEIGHT_OPTIONS
    : [...WEIGHT_OPTIONS, input.maxWeightKg].sort((a, b) => a - b);
  const others = allBuggies
    .filter((b) => b.id !== buggy?.id)
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
  // Ticked buggies stay listed while searching, so a search never hides what is selected.
  const shownOthers = others.filter(
    (b) => input.compatibleWith.includes(b.id) || matchesBuggyText(b, compatibleQuery),
  );

  // Add mode: the buggy just created, shown in the confirmation popup
  const [created, setCreated] = useState<Buggy | null>(null);

  const submit = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    setGeneralError(null);
    setFieldErrors({});
    setSaved(false);
    const payload: BuggyInput = { ...input };
    try {
      if (mode === "add") {
        // Confirm in a popup; the user picks the list or the new buggy's edit page
        setCreated(await createBuggy(payload));
        return;
      }
      const updated = await updateBuggy(buggy!.id, payload);
      setInput(toInput(updated));
      setSaved(true);
      onSaved?.();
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
    if (!buggy) return;
    setConfirmingDelete(false);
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
          <BackButton label="Terug" to="/admin/buggies" />
        </div>
        {mode === "edit" && <h1 className={s.title}>Buggy ID: {buggy?.code}</h1>}

        <form className={s.form} onSubmit={(e) => void submit(e)}>
          <div className={s.column}>
            <div className={s.photos}>
              <div className={s.mainPhoto}>
                {images[0] ? (
                  <PhotoTile src={images[0]} alt={`${input.name || "Buggy"} 1`} onDelete={() => void removeImage(0)} />
                ) : (
                  <svg className={s.placeholder} viewBox="0 0 48 48" role="img" aria-label="Geen foto">
                    <rect width="48" height="48" rx="6" fill="var(--accent-greenblue)" />
                    <circle cx="15" cy="16" r="5" fill="var(--bg-raised)" />
                    <path d="M5 39 17 27 24 33 35 21 44 30" fill="none" stroke="var(--bg-raised)" strokeWidth="5" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              {Array.from({ length: SLOTS }, (_, i) => {
                const src = images[i + 1];
                if (src) {
                  return (
                    <div key={i} className={s.slot}>
                      <PhotoTile src={src} alt={`${input.name || "Buggy"} ${i + 2}`} onDelete={() => void removeImage(i + 1)} />
                    </div>
                  );
                }
                // First free slot is the upload button
                if (i === Math.max(images.length - 1, 0)) {
                  return (
                    <button
                      key={i}
                      type="button"
                      className={`${s.slot} ${s.empty} ${s.add}`}
                      disabled={!buggy}
                      title={buggy ? "Afbeelding toevoegen" : "Sla de buggy eerst op"}
                      aria-label="Afbeelding toevoegen"
                      onClick={() => fileInput.current?.click()}
                    >
                      +
                    </button>
                  );
                }
                return <div key={i} className={`${s.slot} ${s.empty}`} aria-hidden="true" />;
              })}
              <input
                ref={fileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadImage(file);
                  e.target.value = "";
                }}
              />
            </div>
            {/*<fieldset className={s.section}>*/}
            {/*  <legend>Max. Huurtijd</legend>*/}
            {/*  <div className={s.pills}>*/}
            {/*    {RENTAL_MONTHS.map((months) => (*/}
            {/*      <label key={months} className={s.pill}>*/}
            {/*        <input*/}
            {/*          type="radio"*/}
            {/*          name="rentalMonths"*/}
            {/*          checked={input.maxRentalMonths === months}*/}
            {/*          onChange={() => set({ maxRentalMonths: months })}*/}
            {/*        />*/}
            {/*        <span>{months === 12 ? "1 jr." : `${months} ma.`}</span>*/}
            {/*      </label>*/}
            {/*    ))}*/}
            {/*  </div>*/}
            {/*  {fieldErrors.maxRentalMonths && (*/}
            {/*    <p className={s.fieldError} role="alert">*/}
            {/*      {fieldErrors.maxRentalMonths}*/}
            {/*    </p>*/}
            {/*  )}*/}
            {/*</fieldset>*/}
            {/* Prices are for admins: a technieker never gets them from the backend */}
            {isAdmin && (
              <FormField
                label="Prijs per dag (€)"
                type="number"
                min={minimumPrice}
                step="0.01"
                required
                value={input.pricePerDay}
                error={fieldErrors.pricePerDay}
                onChange={(e) => set({ pricePerDay: Number(e.target.value) })}
              />
            )}
            <fieldset className={s.section}>
              <legend>Kenmerken Buggy</legend>
              {featureList?.length === 0 && <p className={s.albumNote}>Nog geen kenmerken. Een admin voegt ze toe bij Overzicht Website.</p>}
              <div className={s.pills}>
                {(featureList ?? []).map((feature) => (
                  <FeatureCheckbox
                    key={feature.id}
                    chip
                    label={feature.label}
                    checked={input.features.includes(feature.id)}
                    onChange={(checked) => toggleFeature(feature.id, checked)}
                  />
                ))}
              </div>
              {fieldErrors.features && (
                <p className={s.fieldError} role="alert">
                  {fieldErrors.features}
                </p>
              )}
            </fieldset>
          </div>

          <div className={s.column}>
            <div className={s.field}>
              <label htmlFor="brand">Merk</label>
              {customBrand ? (
                <div className={s.inline}>
                  <input
                    id="brand"
                    placeholder="Nieuw merk"
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void addBrand();
                      }
                    }}
                  />
                  <button
                    className={s.linkButton}
                    type="button"
                    disabled={!newBrand.trim()}
                    onClick={() => void addBrand()}
                  >
                    Toevoegen
                  </button>
                  <button
                    className={s.linkButton}
                    type="button"
                    onClick={() => {
                      setCustomBrand(false);
                      setBrandError(null);
                    }}
                  >
                    Annuleren
                  </button>
                </div>
              ) : (
                <select
                  id="brand"
                  required
                  value={input.brand}
                  onChange={(e) => {
                    if (e.target.value === "__custom__") setCustomBrand(true);
                    else set({ brand: e.target.value });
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
                  {isAdmin && <option value="__custom__">+ Nieuw merk toevoegen…</option>}
                </select>
              )}
              {(brandError ?? fieldErrors.brand) && (
                <p className={s.fieldError} role="alert">
                  {brandError ?? fieldErrors.brand}
                </p>
              )}
            </div>
            <FormField
              label="Model"
              required
              value={input.name}
              error={fieldErrors.name}
              onChange={(e) => set({ name: e.target.value })}
            />
            <SelectField
              id="type"
              label="Buggy Type"
              value={input.type}
              error={fieldErrors.type}
              options={types.map((type) => [type, typeLabel(type)])}
              onChange={(type) => set({ type })}
            />
            {/* New buggies start in intake; reserved, lent, inspected or scrapped ones change status in the werkplaats */}
            {!buggy ? (
              <div className={s.field}>
                <span>Status</span>
                <p>{statusLabels.intake}: eerst nakijken in de werkplaats</p>
              </div>
            ) : MANUAL_STATUSES.includes(buggy.status) ? (
              <SelectField
                id="status"
                label="Status"
                value={input.status}
                error={fieldErrors.status}
                options={MANUAL_STATUSES.map((status) => [status, statusLabels[status]])}
                onChange={(status) => set({ status: status as BuggyStatus })}
              />
            ) : (
              <div className={s.field}>
                <span>Status</span>
                <p>
                  {statusLabels[input.status]} (<Link to="/admin/werkplaats">aanpassen in de werkplaats</Link>)
                </p>
              </div>
            )}
            <SelectField
              id="color"
              label="Kleur"
              value={input.color ?? ""}
              error={fieldErrors.color}
              empty="Kies een kleur…"
              options={COLORS.map((color) => [color, colorLabels[color]])}
              onChange={(color) => set({ color: (color || null) as BuggyColor | null })}
            />
            <SelectField
              id="seatType"
              label="Type Zitje"
              value={input.seatType ?? ""}
              error={fieldErrors.seatType}
              empty="Niet van toepassing"
              options={SEAT_TYPES.map((seat) => [seat, seatTypeLabels[seat]])}
              onChange={(seat) => set({ seatType: (seat || null) as SeatType | null })}
            />
            <SelectField
              id="weight"
              label="Gewicht (draagt tot)"
              value={String(input.maxWeightKg)}
              error={fieldErrors.maxWeightKg}
              options={weights.map((kg) => [String(kg), formatWeight(kg)])}
              onChange={(kg) => set({ maxWeightKg: Number(kg) })}
            />
            <FormField
              label="Locatie"
              required
              value={input.zone}
              error={fieldErrors.zone}
              onChange={(e) => set({ zone: e.target.value })}
            />
          </div>

          <div className={s.column}>
            <fieldset className={s.section}>
              <legend>Past met</legend>
              {others.length === 0 ? (
                <p className={s.albumNote}>Nog geen andere buggy's.</p>
              ) : (
                <>
                  <input
                    type="search"
                    className={s.checklistSearch}
                    aria-label="Zoek een buggy voor past met"
                    placeholder="Zoek op naam, merk of code…"
                    value={compatibleQuery}
                    onChange={(e) => setCompatibleQuery(e.target.value)}
                  />
                  <div className={s.checklist}>
                    {shownOthers.length === 0 && <p className={s.albumNote}>Geen buggy gevonden.</p>}
                    {shownOthers.map((other) => (
                      <label key={other.id}>
                        <input
                          type="checkbox"
                          checked={input.compatibleWith.includes(other.id)}
                          onChange={(e) => toggleCompatible(other.id, e.target.checked)}
                        />
                        <span>
                          {describeBuggy(other)} <small>({other.code})</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}
              {fieldErrors.compatibleWith && (
                <p className={s.fieldError} role="alert">
                  {fieldErrors.compatibleWith}
                </p>
              )}
            </fieldset>

            <div className={s.field}>
              <label htmlFor="description">Omschrijving</label>
              <textarea
                id="description"
                rows={5}
                placeholder="Product Omschrijving..."
                value={input.description}
                onChange={(e) => set({ description: e.target.value })}
              />
              {fieldErrors.description && (
                <p className={s.fieldError} role="alert">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            {/*<fieldset className={s.section}>*/}
            {/*  <legend>Badge</legend>*/}
            {/*<div className={s.badgeRow} role="radiogroup" aria-label="Badge">*/}
            {/*  <label>*/}
            {/*    <input*/}
            {/*      type="radio"*/}
            {/*      name="isNew"*/}
            {/*      checked={!input.isNew}*/}
            {/*      onChange={() => set({ isNew: false })}*/}
            {/*    />*/}
            {/*    Pre-Loved*/}
            {/*  </label>*/}
            {/*  <label>*/}
            {/*    <input*/}
            {/*      type="radio"*/}
            {/*      name="isNew"*/}
            {/*      checked={input.isNew}*/}
            {/*      onChange={() => set({ isNew: true })}*/}
            {/*    />*/}
            {/*    Nieuw!*/}
            {/*  </label>*/}
            {/*</div>*/}
            {/*</fieldset>*/}

            {generalError && (
              <p className={s.message} role="alert">
                {generalError}
              </p>
            )}
            {saved && !generalError && <p className={s.saved}>Opgeslagen.</p>}

            <div className={s.actions}>
              <button className={`btn ${s.action}`} type="submit" disabled={saving}>
                {saving ? "Bezig…" : mode === "add" ? "Creëer Buggy" : "Update Buggy"}
              </button>
              {mode === "edit" && buggy && (
                <button
                  className={`btn btnOutline ${s.action}`}
                  type="button"
                  onClick={() => navigate(`/admin/buggies/${buggy.id}/paspoort`)}
                >
                  Paspoort Openen
                </button>
              )}
              {mode === "add" && (
                <button className={`btn btnOutline ${s.action}`} type="button" onClick={cancel}>
                  Annuleren
                </button>
              )}
              {isAdmin && mode === "edit" && buggy && (
                <button className={`btn btnOutline ${s.action}`} type="button" onClick={() => setConfirmingDelete(true)}>
                  Verwijderen
                </button>
              )}
            </div>
          </div>
        </form>

        {created && (
          <Modal title="Buggy aangemaakt" onClose={() => navigate(`/admin/buggies/${created.id}`)}>
            <p>
              {created.brand} {created.name} is toegevoegd met code <strong>{created.code}</strong>.
            </p>
            <div className={s.createdActions}>
              <button className="btn" type="button" autoFocus onClick={() => navigate(`/admin/buggies/${created.id}`)}>
                Buggy bewerken
              </button>
              <button className="btn btnOutline" type="button" onClick={() => navigate("/admin/buggies")}>
                Naar de lijst
              </button>
            </div>
          </Modal>
        )}
        {confirmingDelete && (
          <ConfirmDialog
            text="Weet u zeker dat u door wilt gaan? Deze handeling kan niet ongedaan worden gemaakt en zal dit item definitief verwijderen."
            confirmLabel="Buggy Verwijderen"
            onConfirm={() => void remove()}
            onCancel={() => setConfirmingDelete(false)}
          />
        )}
      </Container>
    </main>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: [value: string, label: string][];
  onChange: (value: string) => void;
  error?: string;
  /** Label of an empty first option ("" = no value); omit to make a value required. */
  empty?: string;
}

function SelectField({ id, label, value, options, onChange, error, empty }: SelectFieldProps) {
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {empty !== undefined && <option value="">{empty}</option>}
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
      {error && (
        <p className={s.fieldError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface PhotoTileProps {
  src: string;
  alt: string;
  onDelete: () => void;
}

function PhotoTile({ src, alt, onDelete }: PhotoTileProps) {
  return (
    <>
      <img className={s.photo} src={assetUrl(src)} alt={alt} />
      <button type="button" className={s.photoDelete} aria-label={`Verwijder ${alt}`} onClick={onDelete}>
        ✕
      </button>
    </>
  );
}
