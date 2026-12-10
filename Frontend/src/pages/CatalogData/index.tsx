import { getBrands, getBuggyTypes, getFeatures } from "@/api";
import Container from "@/components/Container";
import PageHeading from "@/components/PageHeading";
import { useApi } from "@/hooks/useApi";
import s from "./style.module.css";

/** Read-only brands, types and features for techniekers; admins manage them on /admin/website. */
export default function CatalogData() {
  const { data, error, loading } = useApi(
    () => Promise.all([getBrands(), getBuggyTypes(), getFeatures()]),
    [],
  );
  const [brands, types, features] = data ?? [[], [], []];

  const byCategory = new Map<string, string[]>();
  for (const f of features) byCategory.set(f.category, [...(byCategory.get(f.category) ?? []), f.label]);

  return (
    <main>
      <Container>
        <PageHeading title="Catalogusgegevens" backTo="/admin">
          <p>Alleen lezen. Aanpassen kan enkel een admin.</p>
        </PageHeading>

        {loading && <p className={s.message}>Laden…</p>}
        {error && (
          <p className={s.message} role="alert">
            {error}
          </p>
        )}

        {data && (
          <div className={s.grid}>
            <section className={s.card}>
              <h2>Merken</h2>
              <ul>
                {brands.map((b) => (
                  <li key={b.id}>{b.name}</li>
                ))}
                {brands.length === 0 && <li>Nog geen merken.</li>}
              </ul>
            </section>

            <section className={s.card}>
              <h2>Types</h2>
              <ul>
                {types.map((t) => (
                  <li key={t.id}>{t.name}</li>
                ))}
                {types.length === 0 && <li>Nog geen types.</li>}
              </ul>
            </section>

            <section className={s.card}>
              <h2>Kenmerken</h2>
              {features.length === 0 && <p>Nog geen kenmerken.</p>}
              {[...byCategory].map(([category, labels]) => (
                <div key={category}>
                  <h3>{category}</h3>
                  <ul>
                    {labels.map((label) => (
                      <li key={label}>{label}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </div>
        )}
      </Container>
    </main>
  );
}
