import { useState, type SyntheticEvent } from "react";
import { createBabytheek, deleteBabytheek, getBabytheken, updateBabytheek } from "@/api";
import type { Babytheek, BabytheekInput } from "@/api/types";
import { useApi } from "@/hooks/useApi";
import { errorFields, errorMessage } from "@/lib/errors";
import s from "./style.module.css";

const EMPTY: BabytheekInput = { name: "", email: "", address: "" };
const FIELDS: [keyof BabytheekInput, string, string][] = [
  ["name", "Naam", "text"],
  ["email", "E-mailadres", "email"],
  ["address", "Adres", "text"],
];

/** "E-mails babytheken": who gets the rental mails for the volunteers of each babytheek. */
export default function BabytheekManager() {
  const { data: loaded, error: loadError } = useApi(getBabytheken, []);
  const [list, setList] = useState<Babytheek[] | null>(null);
  const [draft, setDraft] = useState<BabytheekInput>(EMPTY);
  const [editing, setEditing] = useState<Babytheek | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [prevLoaded, setPrevLoaded] = useState<Babytheek[] | null>(null);
  if (loaded !== prevLoaded) {
    setPrevLoaded(loaded);
    setList(loaded);
  }

  const sorted = (items: Babytheek[]) => [...items].sort((a, b) => a.name.localeCompare(b.name, "nl"));
  const complete = (b: BabytheekInput) => b.name.trim() !== "" && b.email.trim() !== "";

  const run = async (action: () => Promise<void>): Promise<void> => {
    setError(null);
    try {
      await action();
    } catch (err) {
      const fields = errorFields(err);
      setError(fields ? Object.values(fields).join(" ") : errorMessage(err));
    }
  };

  const add = (e: SyntheticEvent): void => {
    e.preventDefault();
    void run(async () => {
      const created = await createBabytheek(draft);
      setList((prev) => sorted([...(prev ?? []), created]));
      setDraft(EMPTY);
    });
  };

  const save = (e: SyntheticEvent): void => {
    e.preventDefault();
    if (!editing) return;
    void run(async () => {
      const { id, ...input } = editing;
      const updated = await updateBabytheek(id, input);
      setList((prev) => sorted((prev ?? []).map((b) => (b.id === updated.id ? updated : b))));
      setEditing(null);
    });
  };

  const remove = (babytheek: Babytheek): void => {
    if (!window.confirm(`Babytheek "${babytheek.name}" verwijderen? Haar vrijwilligers krijgen dan geen babytheek meer.`)) return;
    void run(async () => {
      await deleteBabytheek(babytheek.id);
      setList((prev) => (prev ?? []).filter((b) => b.id !== babytheek.id));
    });
  };

  return (
    <section className={s.brands} aria-labelledby="babytheken-title">
      <h2 id="babytheken-title">E-mails babytheken</h2>
      <p className={s.hint}>
        Een babytheek krijgt de e-mails over de reserveringen van haar vrijwilligers. Welke babytheek bij
        een vrijwilliger hoort, kies je bij het account van de vrijwilliger.
      </p>
      {(loadError ?? error) && (
        <p className={s.message} role="alert">
          {loadError ?? error}
        </p>
      )}

      <form className={s.babytheekForm} onSubmit={add}>
        {FIELDS.map(([key, label, type]) => (
          <input
            key={key}
            type={type}
            aria-label={label}
            placeholder={label}
            required={key !== "address"}
            value={draft[key]}
            onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          />
        ))}
        <button className="btn" type="submit" disabled={!complete(draft)}>
          Toevoegen
        </button>
      </form>

      {list && (
        <ul className={`${s.brandList} ${s.babytheekList}`}>
          {list.map((babytheek) => (
            <li key={babytheek.id}>
              {editing?.id === babytheek.id ? (
                <form className={s.babytheekForm} onSubmit={save}>
                  {FIELDS.map(([key, label, type], i) => (
                    <input
                      key={key}
                      type={type}
                      aria-label={`${label} van ${babytheek.name}`}
                      placeholder={label}
                      autoFocus={i === 0}
                      required={key !== "address"}
                      value={editing[key]}
                      onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                      onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                    />
                  ))}
                  <button type="submit" disabled={!complete(editing)}>
                    Opslaan
                  </button>
                  <button type="button" onClick={() => setEditing(null)}>
                    Annuleren
                  </button>
                </form>
              ) : (
                <>
                  <span className={s.brandName}>
                    {babytheek.name}
                    <small>
                      {babytheek.email}
                      {babytheek.address && ` · ${babytheek.address}`}
                    </small>
                  </span>
                  <button type="button" onClick={() => setEditing(babytheek)}>
                    Wijzigen
                  </button>
                  <button type="button" onClick={() => remove(babytheek)}>
                    Verwijderen
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {list?.length === 0 && <p className={s.hint}>Nog geen babytheken.</p>}
    </section>
  );
}
