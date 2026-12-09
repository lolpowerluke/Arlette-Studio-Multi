import { useState } from "react";
import { Link } from "react-router-dom";
import type { Buggy } from "@/api/types";
import { assetUrl } from "@/api/client";
import { getBuggyPassportUrl } from "@/api/buggies";
import { statusLabels } from "@/lib/labels";
import s from "./style.module.css";

interface Props {
  buggy: Buggy;
  onDelete: () => void;
}

/** Admin overview row ("BuggyCardAdm" in Figma). */
export default function BuggyCardAdmin({ buggy, onDelete }: Props) {
  const title = `${buggy.brand} - ${buggy.name}`;
  const src = buggy.images[0];
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <article className={s.card}>
      <div className={s.top}>
        <div className={s.frame}>
          <div className={s.inner}>
            {src && src !== failedSrc ? (
              <img src={assetUrl(src)} alt={buggy.name} loading="lazy" onError={() => setFailedSrc(src)} />
            ) : (
              <svg className={s.placeholder} viewBox="0 0 48 48" role="img" aria-label={`${buggy.name} (geen foto)`}>
                <rect width="48" height="48" rx="6" fill="var(--buggy-frame-bg)" />
                <circle cx="14" cy="15" r="4.5" fill="var(--white)" />
                <path d="M3 40 16 28 23 33 35 19 46 30" fill="none" stroke="var(--white)" strokeWidth="5" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </div>
        <div className={s.info}>
          <h3>{title}</h3>
          <p>Status: {statusLabels[buggy.status]}</p>
        </div>
        <div className={s.actions}>
          <Link className={s.icon} to={`/admin/buggies/${buggy.id}`} aria-label={`${title} aanpassen`}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 17.2V21h3.8L17.8 10 14 6.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.9z" />
            </svg>
          </Link>
          <button className={`${s.icon} ${s.delete}`} type="button" onClick={onDelete} aria-label={`${title} verwijderen`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 4 20 20M20 4 4 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      <div className={s.bottom}>
        <dl className={s.specs}>
          <div>
            <dt>Locatie:</dt>
            <dd>{buggy.zone}</dd>
          </div>
          <div>
            <dt>Max Gewicht Kind:</dt>
            <dd>{buggy.maxWeightKg}kg</dd>
          </div>
        </dl>
        <button className={s.print} type="button" onClick={() => window.open(getBuggyPassportUrl(buggy.id), "_blank")}>
          Paspoort Printen
        </button>
      </div>
    </article>
  );
}
