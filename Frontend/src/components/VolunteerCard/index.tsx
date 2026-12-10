import type { Volunteer } from "@/api/types";
import AdminRow from "@/components/AdminRow";
import Avatar from "@/components/Avatar";
import s from "./style.module.css";

interface Props {
  volunteer: Volunteer;
  /** Read-only row (technieker) when false. */
  editable?: boolean;
  onDelete: () => void;
}

/** Volunteer row ("Vrijwilliger" in Figma), in the same AdminRow look as BuggyCardAdmin. */
export default function VolunteerCard({ volunteer, editable = true, onDelete }: Props) {
  return (
    <AdminRow
      media={<Avatar className={s.avatar} src={volunteer.photo} />}
      title={`${volunteer.firstName} ${volunteer.lastName}`}
      editTo={editable ? `/admin/vrijwilligers/${volunteer.id}` : undefined}
      onDelete={editable ? onDelete : undefined}
    >
      <p>Voornaam: {volunteer.firstName}</p>
      <p>Achternaam: {volunteer.lastName}</p>
      <p>Gemeente: {volunteer.municipality || "–"}</p>
    </AdminRow>
  );
}
