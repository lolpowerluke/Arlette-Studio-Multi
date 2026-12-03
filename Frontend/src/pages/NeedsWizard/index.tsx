import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getNeeds } from "@/api";
import type { NeedOption } from "@/api/types";
import WizardBuggy, { type WizardHotspot } from "@/components/WizardBuggy";
import BackButton from "@/components/BackButton";
import Container from "@/components/Container";
import { useApi } from "@/hooks/useApi";
import { categoryLabel } from "@/lib/labels";
import s from "./style.module.css";

/** Hotspots for the categories the API offers; positions match the drawn buggy. */
const HOTSPOT_POSITIONS: Record<string, { x: number; y: number }> = {
  draagmand: { x: 98, y: 58 },
  wielen: { x: 150, y: 106 },
  bekleding: { x: 97, y: 34 },
  vervoer: { x: 163, y: 49 },
};

export default function NeedsWizard() {
  const { data: needs, error, loading } = useApi(getNeeds, []);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const navigate = useNavigate();

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const need of needs ?? []) seen.add(need.category);
    return [...seen];
  }, [needs]);

  // Derived (not effect state): defaults to the first category while loading.
  const active = activeCategory ?? categories[0] ?? null;

  const hotspots: WizardHotspot[] = useMemo(
    () =>
      categories
        .filter((category) => HOTSPOT_POSITIONS[category])
        .map((category) => ({
          category,
          label: categoryLabel(category),
          ...HOTSPOT_POSITIONS[category],
        })),
    [categories],
  );

  const needsForCategory = useMemo(
    () => (needs ?? []).filter((need) => need.category === active),
    [needs, active],
  );

  const selectedCategories = useMemo(() => {
    const byId = new Map((needs ?? []).map((need) => [need.id, need]));
    return new Set(
      selected.map((id) => byId.get(id)?.category).filter((c): c is string => Boolean(c)),
    );
  }, [needs, selected]);

  function toggleNeed(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id],
    );
  }

  function handleSubmit() {
    navigate(`/noden/resultaat?needs=${selected.join(",")}`);
  }

  return (
    <main>
      <Container>
        <BackButton to="/catalogus" label="Terug naar overzicht" />
        <h1>Wat zijn uw noden?</h1>
        <p className={s.intro}>
          Klik op een deel van de buggy en vink aan wat u graag wilt.
        </p>

        {error && <p role="alert">{error}</p>}
        {loading && <p>Noden laden…</p>}

        {needs && needs.length > 0 && (
          <div className={s.layout}>
            <div className={s.stage}>
              <WizardBuggy
                hotspots={hotspots}
                activeCategory={active}
                selectedCategories={selectedCategories}
                onSelect={setActiveCategory}
              />
              <div className={s.categoryTabs} aria-label="Delen van de buggy">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={category === active}
                    className={`${s.tab} ${category === active ? s.tabActive : ""}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {categoryLabel(category)}
                  </button>
                ))}
              </div>
            </div>

            <aside className={s.panel} aria-label="Ik wil graag…">
              {active && (
                <>
                  <h2>{categoryLabel(active)}</h2>
                  <p className={s.info}>{needsForCategory[0]?.info}</p>

                  <ul className={s.options}>
                    {needsForCategory.map((need: NeedOption) => (
                      <li key={need.id}>
                        <label className={s.option}>
                          <input
                            type="checkbox"
                            checked={selected.includes(need.id)}
                            onChange={() => toggleNeed(need.id)}
                          />
                          <span>Ik wil graag… {need.label}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className={s.summary}>
                {selected.length > 0 ? (
                  <p>{selected.length} wens(en) gekozen</p>
                ) : (
                  <p>Nog geen wensen gekozen.</p>
                )}
                <button className="btn" type="button" onClick={handleSubmit}>
                  Klik hier
                </button>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </main>
  );
}
