import type { BuggyFeature, BuggyStatus } from "@/api/types";
import type { BuggyFilters } from "@/api/buggies";
import { featureLabels, statusLabels } from "@/lib/labels";
import FeatureCheckbox from "@/components/FeatureCheckbox";
import SidebarFilter from "@/components/SidebarFilter";
import s from "./style.module.css";

interface Props {
  filters: BuggyFilters;
  onChange: (update: Partial<BuggyFilters>) => void;
  onToggleValue: (key: "status" | "features", value: string) => void;
  onReset: () => void;
}

const STATUSES: BuggyStatus[] = [
  "beschikbaar",
  "uitgeleend",
  "te_herstellen",
  "in_reparatie",
];

const FEATURES = Object.keys(featureLabels) as BuggyFeature[];

/**
 * Catalogue filters ("filters" in Figma). Only contract-supported filters are
 * interactive; the Figma-only trio stays disabled until the data model exists
 * (contract TODO).
 */
export default function FilterPanel({ filters, onChange, onToggleValue, onReset }: Props) {
  return (
    <form className={s.panel} aria-label="Filters" onSubmit={(e) => e.preventDefault()}>
      <div className={s.header}>
        <h2>Filters</h2>
        <button type="button" className={s.reset} onClick={onReset} aria-label="Filters wissen">
          ✕
        </button>
      </div>

      <SidebarFilter
        title="Beschikbaarheid"
        filters={STATUSES.map((status) => ({ name: statusLabels[status] }))}
        selected={(filters.status ?? []).map((status) => statusLabels[status])}
        onToggle={(label) => {
          const status = STATUSES.find((st) => statusLabels[st] === label);
          if (status) onToggleValue("status", status);
        }}
      />

      <div className={s.toggleRow}>
        <input
          type="checkbox"
          id="includeLent"
          checked={filters.includeLent === true}
          onChange={(e) => onChange({ includeLent: e.target.checked || undefined })}
        />
        <label htmlFor="includeLent">Uitgeleende buggy's tonen?</label>
      </div>

      <details className={s.more}>
        <summary>Meer filters</summary>

        <fieldset className={s.group}>
          <legend>Kenmerken</legend>
          {FEATURES.map((feature) => (
            <FeatureCheckbox
              key={feature}
              feature={feature}
              checked={(filters.features ?? []).includes(feature)}
              onChange={(checked) => {
                const current = filters.features ?? [];
                onChange({
                  features: checked ? [...current, feature] : current.filter((f) => f !== feature),
                });
              }}
            />
          ))}
        </fieldset>

        {/* Contract TODO: no data model yet — shown disabled until decided with designers. */}
        <fieldset className={s.group} disabled>
          <legend>Nog niet beschikbaar</legend>
          <label className={s.disabled}>
            Aantal kinderen
            <select disabled><option>—</option></select>
          </label>
          <label className={s.disabled}>
            Leeftijd van het kind
            <select disabled><option>—</option></select>
          </label>
          <label className={s.disabled}>
            Onderdeel
            <select disabled><option>—</option></select>
          </label>
        </fieldset>
      </details>
    </form>
  );
}
