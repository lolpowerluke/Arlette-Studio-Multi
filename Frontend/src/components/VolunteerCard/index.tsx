import { Link } from "react-router-dom";
import type { Volunteer } from "@/api/types";
import s from "./style.module.css";

interface Props {
  volunteer: Volunteer;
}

/** Volunteer card ("Vrijwilliger" in Figma): Naam, Achternaam, Code — click goes to edit. */
export default function VolunteerCard({ volunteer }: Props) {
  return (
    <Link className={`card ${s.card}`} to={`/admin/vrijwilligers/${volunteer.id}`}>
      <span className={s.name}>
        {volunteer.firstName} {volunteer.lastName}
      </span>
      <span className={s.code}>Code: {volunteer.code}</span>
    </Link>
  );
}
