import { apiUrl } from "@/api/client";
import { Link } from "react-router-dom";
import type { Buggy } from "@/api/types";
import s from "./style.module.css";

interface Props {
  buggy: Buggy;
}

/**
 * Catalogue card ("BuggyCard" / "BuggyCardNieuw" in Figma — one component,
 * the badge comes from `isNew`). Placeholder frame when there is no image yet.
 */
export default function BuggyCard({ buggy }: Props) {
  const image = buggy.images[0];

  return (
    <article className="card">
      <div className={s.imageFrame}>
        {image ? (
          <img className={s.image} src={apiUrl(image)} alt={buggy.name} />
        ) : (
          <span className={s.imagePlaceholder} aria-hidden="true" />
        )}
        <span className={`chip ${buggy.isNew ? "chipPink" : "chipYellow"} ${s.badge}`}>
          {buggy.isNew ? "Nieuw!" : "Pre-Loved"}
        </span>
      </div>
      <div className={s.info}>
        <h3 className={s.name}>{buggy.name}</h3>
        <p className={s.brand}>{buggy.brand}</p>
      </div>
      <Link className={`btn ${s.button}`} to={`/buggy/${buggy.id}`}>
        Bekijk
      </Link>
    </article>
  );
}
