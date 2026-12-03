import { getBuggies } from "@/api";
import BuggyForm from "@/components/BuggyForm";
import { useApi } from "@/hooks/useApi";

/** "Nieuwe buggy toevoegen" — BuggyForm in add mode; brands come from existing buggies. */
export default function BuggyAdd() {
  const { data: allBuggies } = useApi(() => getBuggies(), []);

  return <BuggyForm mode="add" allBuggies={allBuggies ?? []} />;
}
