import { useState, type SyntheticEvent } from "react";
import { createBrand, deleteBrand, getBrands, renameBrand } from "@/api";
import type { Brand } from "@/api/types";
import { useApi } from "@/hooks/useApi";
import { errorFields, errorMessage } from "@/lib/errors";
import s from "./style.module.css";

/** "Merken": the admin-managed brand list behind the BuggyForm brand dropdown. */
export default function BrandManager() {
  const { data: loaded, error: loadError, loading } = useApi(getBrands, []);
  const [brands, setBrands] = useState<Brand[] | null>(null);
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [prevLoaded, setPrevLoaded] = useState<Brand[] | null>(null);
  if (loaded !== prevLoaded) {
    setPrevLoaded(loaded);
    setBrands(loaded);
  }

  const sorted = (list: Brand[]) => [...list].sort((a, b) => a.name.localeCompare(b.name, "nl"));

  const run = async (action: () => Promise<void>): Promise<void> => {
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorFields(err)?.name ?? errorMessage(err));
    }
  };

  const add = (e: SyntheticEvent): void => {
    e.preventDefault();
    void run(async () => {
      const created = await createBrand(newName);
      setBrands((prev) => sorted([...(prev ?? []), created]));
      setNewName("");
    });
  };

  const saveRename = (): void => {
    if (!editing) return;
    void run(async () => {
      const updated = await renameBrand(editing.id, editing.name);
      setBrands((prev) => sorted((prev ?? []).map((b) => (b.id === updated.id ? updated : b))));
      setEditing(null);
    });
  };

  const remove = (brand: Brand): void => {
    if (!window.confirm(`Merk "${brand.name}" verwijderen?`)) return;
    void run(async () => {
      await deleteBrand(brand.id);
      setBrands((prev) => (prev ?? []).filter((b) => b.id !== brand.id));
    });
  };

  return (
    <section className={s.brands} aria-labelledby="brands-title">
      <h2 id="brands-title">Merken</h2>
      <p className={s.hint}>
        De lijst in het merk-keuzemenu van een buggy. Een nieuwe naam wordt ook op alle buggy's
        van dat merk aangepast; een merk dat nog gebruikt wordt kan niet verwijderd worden.
      </p>
      {(loadError ?? error) && (
        <p className={s.message} role="alert">
          {loadError ?? error}
        </p>
      )}

      <form className={s.brandAdd} onSubmit={add}>
        <label htmlFor="new-brand" className={s.visuallyHidden}>
          Nieuw merk
        </label>
        <input
          id="new-brand"
          placeholder="Nieuw merk"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button className="btn" type="submit" disabled={!newName.trim()}>
          Toevoegen
        </button>
      </form>

      {loading && !brands && <p className={s.hint}>Laden…</p>}
      {brands?.length === 0 && <p className={s.hint}>Nog geen merken.</p>}

      {brands && brands.length > 0 && (
        <ul className={s.brandList}>
          {brands.map((brand) => (
            <li key={brand.id}>
              {editing?.id === brand.id ? (
                <>
                  <input
                    aria-label={`Nieuwe naam voor ${brand.name}`}
                    value={editing.name}
                    autoFocus
                    onChange={(e) => setEditing({ id: brand.id, name: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveRename();
                      if (e.key === "Escape") setEditing(null);
                    }}
                  />
                  <button type="button" disabled={!editing.name.trim()} onClick={saveRename}>
                    Opslaan
                  </button>
                  <button type="button" onClick={() => setEditing(null)}>
                    Annuleren
                  </button>
                </>
              ) : (
                <>
                  <span className={s.brandName}>
                    {brand.name}
                    <small>
                      {brand.buggyCount} {brand.buggyCount === 1 ? "buggy" : "buggy's"}
                    </small>
                  </span>
                  <button type="button" onClick={() => setEditing({ id: brand.id, name: brand.name })}>
                    Wijzigen
                  </button>
                  <button
                    type="button"
                    disabled={brand.buggyCount > 0}
                    title={brand.buggyCount > 0 ? "Nog in gebruik" : undefined}
                    onClick={() => remove(brand)}
                  >
                    Verwijderen
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
