import { Link } from "react-router-dom";
import type { Volunteer } from "@/api/types";
import Avatar from "@/components/Avatar";
import s from "./style.module.css";

interface Props {
  volunteer: Volunteer;
  onDelete: () => void;
}

/** Volunteer row ("Vrijwilliger" in Figma): photo, Naam, Achternaam, Gemeente + edit/delete. */
export default function VolunteerCard({ volunteer, onDelete }: Props) {
  const fullName = `${volunteer.firstName} ${volunteer.lastName}`;

  return (
    <article className="rowCard">
      <Avatar className={s.avatar} src={volunteer.photo} />
      <dl className={s.details}>
        <div>
          <dt>Naam:</dt>
          <dd>{volunteer.firstName}</dd>
        </div>
        <div>
          <dt>Achternaam:</dt>
          <dd>{volunteer.lastName}</dd>
        </div>
        <div>
          <dt>Gemeente:</dt>
          <dd>{volunteer.municipality || "–"}</dd>
        </div>
      </dl>
      <Link className="iconBtn" to={`/admin/vrijwilligers/${volunteer.id}`} aria-label={`${fullName} aanpassen`}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3 17.2V21h3.8L17.8 10 14 6.2zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.9z" />
        </svg>
      </Link>
      <button className="iconBtn iconBtnDelete" type="button" onClick={onDelete} aria-label={`${fullName} verwijderen`}>
        ✕
      </button>
    </article>
  );
}
