import s from "./style.module.css";

export interface WizardHotspot {
  category: string;
  label: string;
  /** Position within the illustration, in a 200x140 viewBox space. */
  x: number;
  y: number;
}

interface Props {
  hotspots: WizardHotspot[];
  activeCategory: string | null;
  /** Categories with at least one selected need. */
  selectedCategories: ReadonlySet<string>;
  onSelect: (category: string) => void;
}

/** Decorative side-view buggy; the hotspots are real buttons overlaid on top. */
export default function WizardBuggy({ hotspots, activeCategory, selectedCategories, onSelect }: Props) {
  return (
    <div className={s.stage}>
      <svg className={s.illustration} viewBox="0 0 200 140" aria-hidden="true">
        {/* frame */}
        <path
          d="M55 105 L75 70 L140 70 L150 105"
          fill="none"
          stroke="var(--wizard-line)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* hood / bekleding */}
        <path
          d="M62 68 Q97 18 132 68"
          fill="var(--wizard-hood)"
          stroke="var(--wizard-line)"
          strokeWidth="4"
        />
        {/* seat / draagmand */}
        <rect
          x="68"
          y="45"
          width="60"
          height="26"
          rx="10"
          fill="var(--wizard-seat)"
          stroke="var(--wizard-line)"
          strokeWidth="4"
        />
        {/* handle / vervoer */}
        <path
          d="M138 62 L172 38"
          stroke="var(--wizard-line)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="176" cy="36" r="6" fill="var(--wizard-handle)" stroke="var(--wizard-line)" strokeWidth="3" />
        {/* wheels / wielen */}
        <circle cx="55" cy="106" r="20" fill="var(--wizard-line)" />
        <circle cx="55" cy="106" r="8" fill="var(--wizard-wheel-hub)" />
        <circle cx="150" cy="106" r="20" fill="var(--wizard-line)" />
        <circle cx="150" cy="106" r="8" fill="var(--wizard-wheel-hub)" />
      </svg>

      {hotspots.map((hotspot) => {
        const active = hotspot.category === activeCategory;
        const selected = selectedCategories.has(hotspot.category);
        return (
          <button
            key={hotspot.category}
            type="button"
            className={`${s.hotspot} ${active ? s.active : ""} ${selected ? s.selected : ""}`}
            style={{ left: `${(hotspot.x / 200) * 100}%`, top: `${(hotspot.y / 140) * 100}%` }}
            aria-pressed={active}
            aria-label={hotspot.label}
            title={hotspot.label}
            onClick={() => onSelect(hotspot.category)}
          />
        );
      })}
    </div>
  );
}
