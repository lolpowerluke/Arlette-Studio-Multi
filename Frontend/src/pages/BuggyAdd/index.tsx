import { getBuggies } from "@/api";
import BuggyForm from "@/components/BuggyForm";
import { useApi } from "@/hooks/useApi";

/** "Nieuwe buggy toevoegen" — BuggyForm in add mode; all buggies feed the "Past met" list. */
export default function BuggyAdd() {
  const { data: allBuggies } = useApi(() => getBuggies({ all: true }), []);

  return <BuggyForm mode="add" allBuggies={allBuggies ?? []} />;
}
