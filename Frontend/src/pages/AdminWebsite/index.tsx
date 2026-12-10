import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  getBuggiesBelowMinimum,
  getSettings,
  getTheme,
  updateSettings,
  updateTheme,
} from "@/api";
import type { BelowMinimumBuggy, Settings, Theme } from "@/api/types";
import PageHeading from "@/components/PageHeading";
import Container from "@/components/Container";
import FormField from "@/components/FormField";
import Modal from "@/components/Modal";
import { useTheme } from "@/context/ThemeProvider";
import { useApi } from "@/hooks/useApi";
import { errorMessage } from "@/lib/errors";
import BrandManager from "./BrandManager";
import TypeManager from "./TypeManager";
import FeatureManager from "./FeatureManager";
import BabytheekManager from "./BabytheekManager";
import s from "./style.module.css";

// Dutch labels for the seven "Website-Kleuren" (order = Figma order).
const THEME_FIELDS: [keyof Theme, string][] = [
  ["background1", "Achtergrond 1 (licht)"],
  ["background2", "Achtergrond 2 (donker)"],
  ["textOnBackground1", "Tekst op achtergrond 1"],
  ["textOnBackground2", "Tekst op achtergrond 2"],
  ["textOnButton", "Tekst op knop"],
  ["accent1", "Accent 1"],
  ["accent2", "Accent 2"],
];

/** "Overzicht Website": buffer periode, minimum prijs, 7 kleuren, merkenlijst. */
export default function AdminWebsite() {
  const navigate = useNavigate();
  const { refresh: refreshTheme } = useTheme();

  const {
    data: loadedSettings,
    error: settingsError,
    loading: settingsLoading,
  } = useApi<Settings>(() => getSettings(), []);
  const {
    data: loadedTheme,
    error: themeError,
    loading: themeLoading,
  } = useApi<Theme>(() => getTheme(), []);

  const [settings, setSettings] = useState<Settings | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [saving, setSaving] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Sync local form state when the server data arrives (state adjustment
  // during render, per react.dev/learn/you-might-not-need-an-effect).
  const [prevLoaded, setPrevLoaded] = useState<{ settings: Settings | null; theme: Theme | null }>({
    settings: null,
    theme: null,
  });
  if (loadedSettings !== prevLoaded.settings) {
    setPrevLoaded((p) => ({ ...p, settings: loadedSettings }));
    if (loadedSettings) setSettings(loadedSettings);
  }
  if (loadedTheme !== prevLoaded.theme) {
    setPrevLoaded((p) => ({ ...p, theme: loadedTheme }));
    if (loadedTheme) setTheme(loadedTheme);
  }

  // Buggies that saving would raise to the new minimum
  const pendingMinimum = settings?.minimumPrice ?? 0;
  const priceChanged =
    settings !== null && loadedSettings !== null && pendingMinimum > (loadedSettings.minimumPrice ?? 0);
  const { data: belowMinimum } = useApi<BelowMinimumBuggy[]>(
    () => (priceChanged ? getBuggiesBelowMinimum(pendingMinimum) : Promise.resolve([])),
    [priceChanged, pendingMinimum],
  );
  const affected = priceChanged ? (belowMinimum ?? []) : [];

  const dirty =
    (settings !== null &&
      loadedSettings !== null &&
      (settings.bufferDays !== loadedSettings.bufferDays ||
        settings.maxBufferDays !== loadedSettings.maxBufferDays ||
        settings.maxRentalDays !== loadedSettings.maxRentalDays ||
        settings.minimumPrice !== loadedSettings.minimumPrice ||
        settings.arletteEmail !== loadedSettings.arletteEmail)) ||
    (theme !== null &&
      loadedTheme !== null &&
      JSON.stringify(theme) !== JSON.stringify(loadedTheme));

  const [confirming, setConfirming] = useState(false);

  const submit = (e: SyntheticEvent): void => {
    e.preventDefault();
    if (affected.length) setConfirming(true);
    else void save();
  };

  const save = async (): Promise<void> => {
    setConfirming(false);
    if (!settings || !theme) return;
    setSaving(true);
    setGeneralError(null);
    setSaved(false);
    try {
      const [newSettings, newTheme] = await Promise.all([
        updateSettings(settings),
        updateTheme(theme),
      ]);
      setSettings(newSettings);
      setTheme(newTheme);
      refreshTheme(); // apply the new colours to the whole site immediately
      setSaved(true);
    } catch (err) {
      setGeneralError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const cancel = (): void => {
    if (dirty && !window.confirm("Wijzigingen negeren?")) return;
    navigate("/admin");
  };

  return (
    <main>
      <Container>
        <PageHeading title="Overzicht Website" backTo="/admin" />

        {(settingsError || themeError) && (
          <p className={s.message} role="alert">
            {settingsError ?? themeError}
          </p>
        )}
        {(settingsLoading || themeLoading) && <p className={s.message}>Laden…</p>}

        {settings && theme && (
          <form className={s.form} onSubmit={submit}>
            <fieldset className={s.section}>
              <legend>Instellingen</legend>
              <FormField
                label="Minimum buffer (dagen)"
                type="number"
                min={0}
                required
                value={settings.bufferDays}
                onChange={(e) => setSettings({ ...settings, bufferDays: Number(e.target.value) })}
              />
              <FormField
                label="Maximum buffer (dagen)"
                type="number"
                min={0}
                required
                value={settings.maxBufferDays}
                onChange={(e) => setSettings({ ...settings, maxBufferDays: Number(e.target.value) })}
              />
              <FormField
                label="Minimum prijs per dag (€)"
                type="number"
                min={0}
                step="0.01"
                required
                value={settings.minimumPrice}
                onChange={(e) => setSettings({ ...settings, minimumPrice: Number(e.target.value) })}
              />
              <FormField
                label="Max huurtermijn (dagen)"
                type="number"
                min={0}
                required
                value={settings.maxRentalDays}
                onChange={(e) => setSettings({ ...settings, maxRentalDays: Number(e.target.value) })}
              />
              <FormField
                label="E-mailadres Arlette (krijgt de reserverings-e-mails)"
                type="email"
                value={settings.arletteEmail ?? ""}
                onChange={(e) => setSettings({ ...settings, arletteEmail: e.target.value })}
              />
            </fieldset>

            <fieldset className={s.section}>
              <legend>Kleuren</legend>
              <div className={s.colours}>
                {THEME_FIELDS.map(([key, label]) => (
                  <div className={s.colour} key={key}>
                    <label htmlFor={`colour-${key}`}>{label}</label>
                    <input
                      id={`colour-${key}`}
                      type="color"
                      value={theme[key]}
                      onChange={(e) => setTheme({ ...theme, [key]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </fieldset>

            {generalError && (
              <p className={s.message} role="alert">
                {generalError}
              </p>
            )}
            {saved && !generalError && <p className={s.saved}>Opgeslagen.</p>}

            <div className={s.actions}>
              <button className="btn" type="submit" disabled={saving || !dirty}>
                {saving ? "Bezig…" : "Opslaan"}
              </button>
              <button className="btn btnOutline" type="button" onClick={cancel}>
                Annuleren
              </button>
            </div>
          </form>
        )}

        {confirming && settings && (
          <Modal title="Buggyprijzen verhogen" onClose={() => setConfirming(false)}>
            <div className={s.danger} role="alert">
              <p>
                <strong>Let op:</strong> {affected.length} buggy('s) zitten onder de nieuwe minimumprijs.
                Bij opslaan wordt hun prijs per dag verhoogd naar € {pendingMinimum.toFixed(2)}.
                Dit kan niet ongedaan gemaakt worden.
              </p>
            </div>
            <ul className={s.affected}>
              {affected.map((b) => (
                <li key={b.id}>
                  {b.name} ({b.code}): € {b.pricePerDay.toFixed(2)} → € {pendingMinimum.toFixed(2)}
                </li>
              ))}
            </ul>
            <div className={s.actions}>
              <button className={`btn ${s.dangerButton}`} type="button" onClick={() => void save()}>
                Prijzen verhogen en opslaan
              </button>
              <button className="btn btnOutline" type="button" onClick={() => setConfirming(false)}>
                Annuleren
              </button>
            </div>
          </Modal>
        )}

        <BrandManager />
        <TypeManager />
        <FeatureManager />
        <BabytheekManager />
      </Container>
    </main>
  );
}
