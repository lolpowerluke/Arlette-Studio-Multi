import type { Buggy } from "@/api/types";
import { formatRentalMonths, statusLabels } from "@/lib/labels";
import AdminRow from "@/components/AdminRow";
import BuggyFrame from "@/components/BuggyFrame";

interface Props {
  buggy: Buggy;
  onDelete: () => void;
}

/** Admin overview row ("BuggyCardAdm" in Figma). */
export default function BuggyCardAdmin({ buggy, onDelete }: Props) {
  return (
    <AdminRow
      media={<BuggyFrame src={buggy.images[0]} alt={buggy.name} />}
      title={`${buggy.brand} - ${buggy.name}`}
      editTo={`/admin/buggies/${buggy.id}`}
      onDelete={onDelete}
    >
      <p>Status: {statusLabels[buggy.status]}</p>
      <p>Zone: {buggy.zone}</p>
      <p>Max. Gewicht: {buggy.maxWeightKg} kg</p>
      <p>Max. Uitleentijd: {formatRentalMonths(buggy.maxRentalMonths)}</p>
    </AdminRow>
  );
}
