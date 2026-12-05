import { useId, useState } from "react";
import type { Buggy, BuggyStatus, Role } from "@/api/types";
import type { BuggyFilters } from "@/api/buggies";
import { getFeatures } from "@/api";
import { useApi } from "@/hooks/useApi";
import { countActiveFilters } from "@/lib/filters";
import { publicStatusLabels, statusLabels } from "@/lib/labels";
import FeatureCheckbox from "@/components/FeatureCheckbox";
import SidebarFilter from "@/components/SidebarFilter";
import s from "./style.module.css";

interface Props {
  filters: BuggyFilters;
  onChange: (update: Partial<BuggyFilters>) => void;
  onToggleValue: (key: "status" | "features", value: string | number) => void;
  onReset: () => void;
  /** Every buggy this user may see, unfiltered: source of the options and counts. */
  buggies: Buggy[] | null;
  role: Role;
  title?: string;
  /** Admin overview: list te_herstellen / in_reparatie apart instead of one "In herstel". */
  showRepairDetail?: boolean;
}

// Backend never returns the repair statuses to a volunteer (HIDDEN_FOR_VOLUNTEER).
const STATUSES: Record<Role, BuggyStatus[]> = {
  admin: ["beschikbaar", "uitgeleend", "te_herstellen", "in_reparatie"],
  vrijwilliger: ["beschikbaar", "uitgeleend"],
};

const CONDITIONS = [
  { name: "Nieuw", isNew: true },
  { name: "Pre-Loved", isNew: false },
];

/**
 * Catalogue filters ("filters" in Figma), filled from live data. Can be
 * minimised on mobile. The Figma filters "Aantal kinderen", "Leeftijd van het
 * kind" and "Onderdeel" are left out: the backend has no data for them.
 */
export default function FilterPanel({
  filters,
  onChange,
  onToggleValue,
  onReset,
  buggies,
  role,
  title = "Filters",
  showRepairDetail = false,
}: Props) {
  const bodyId = useId();
  const [open, setOpen] = useState(false);
  const { data: features } = useApi(getFeatures, []);

  const statuses = STATUSES[role];
  const labels = showRepairDetail ? statusLabels : publicStatusLabels;
  // One option per distinct label; "In herstel" stands for both repair statuses.
  const statusOptions = [...new Set(statuses.map((st) => labels[st]))].map((label) => ({
    label,
    values: statuses.filter((st) => labels[st] === label),
  }));
  const selectedStatuses = filters.status ?? [];
  const activeCount = countActiveFilters(filters);
  const count = (test: (buggy: Buggy) => boolean) => buggies?.filter(test).length;
  // Keep the selected zone listed, also when no buggy is in it any more.
  const zones = [
    ...new Set([...(buggies ?? []).map((b) => b.zone), ...(filters.zone ? [filters.zone] : [])]),
  ].sort((a, b) => a.localeCompare(b, "nl", { numeric: true }));

  const heading = (
    <>
      {title}
      {activeCount > 0 && <span className={s.count}>{activeCount}</span>}
    </>
  );

  return (
    <form className={s.panel} aria-label="Filters" onSubmit={(e) => e.preventDefault()}>
      <div className={s.header}>
        <h2>
          <span className={s.staticTitle}>{heading}</span>
          <button
            type="button"
            className={s.toggle}
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen(!open)}
          >
            {heading}
            <span className={`${s.chevron} ${open ? s.chevronOpen : ""}`} aria-hidden="true" />
          </button>
        </h2>
        <button type="button" className={s.reset} onClick={onReset} aria-label="Filters wissen">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            <path d="M3 4h18l-7 9v7l-4-2v-5z" />
            <path d="m17 15 5 5m0-5-5 5" />
          </svg>
        </button>
      </div>

      <div id={bodyId} className={`${s.body} ${open ? s.bodyOpen : ""}`}>
        <SidebarFilter
          title="Beschikbaarheid"
          filters={statusOptions.map(({ label, values }) => ({
            name: label,
            amount: count((b) => values.includes(b.status)),
          }))}
          selected={statusOptions
            .filter(({ values }) => values.some((v) => selectedStatuses.includes(v)))
            .map(({ label }) => label)}
          onToggle={(label) => {
            const option = statusOptions.find((o) => o.label === label);
            if (!option) return;
            // Toggle the group as a whole, in one update.
            const on = option.values.some((v) => selectedStatuses.includes(v));
            const rest = selectedStatuses.filter((v) => !option.values.includes(v));
            const next = on ? rest : [...rest, ...option.values];
            onChange({ status: next.length ? next : undefined });
          }}
        />

        <SidebarFilter
          title="Conditie"
          filters={CONDITIONS.map(({ name, isNew }) => ({
            name,
            amount: count((b) => b.isNew === isNew),
          }))}
          selected={CONDITIONS.filter((c) => c.isNew === filters.isNew).map((c) => c.name)}
          onToggle={(name) => {
            const isNew = name === "Nieuw";
            onChange({ isNew: filters.isNew === isNew ? undefined : isNew });
          }}
        />

        {zones.length > 0 && (
          <SidebarFilter
            title="Zone"
            filters={zones.map((zone) => ({ name: zone, amount: count((b) => b.zone === zone) }))}
            selected={filters.zone ? [filters.zone] : []}
            onToggle={(zone) => onChange({ zone: filters.zone === zone ? undefined : zone })}
          />
        )}

        {/*/!* The backend always shows an admin every buggy. *!/*/}
        {/*{role === "vrijwilliger" && (*/}
        {/*  <label className={s.toggleRow}>*/}
        {/*    Uitgeleende buggy's tonen?*/}
        {/*    <input*/}
        {/*      type="checkbox"*/}
        {/*      checked={filters.includeLent === true}*/}
        {/*      onChange={(e) => onChange({ includeLent: e.target.checked || undefined })}*/}
        {/*    />*/}
        {/*  </label>*/}
        {/*)}*/}

        <details className={s.more}>
          <summary>Meer filters</summary>

          <fieldset className={s.group} aria-label="Kenmerken">
            {features?.map((feature) => (
              <FeatureCheckbox
                key={feature.id}
                label={feature.label}
                checked={(filters.features ?? []).includes(feature.id)}
                onChange={() => onToggleValue("features", feature.id)}
              />
            ))}
          </fieldset>
        </details>
      </div>
    </form>
  );
}
