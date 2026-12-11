import { createBuggyType, deleteBuggyType, getBuggyTypes, renameBuggyType } from "@/api";
import { typeLabel } from "@/lib/labels";
import ChecklistEditor from "./ChecklistEditor";
import NamedListManager from "./NamedListManager";

/**
 * "Types": the admin-managed buggy types behind the BuggyForm type dropdown,
 * plus the passport checklist of each type.
 */
export default function TypeManager() {
  return (
    <>
      <NamedListManager
        id="types"
        title="Types"
        hint="De lijst in het type-keuzemenu van een buggy. Een nieuwe naam wordt ook op alle buggy's van dat type aangepast; een type dat nog gebruikt wordt kan niet verwijderd worden. De eerste 2 letters komen in de code van nieuwe buggy's en moeten uniek zijn. Een nieuw type krijgt het plooibuggy-paspoort; pas het aan onder 'Checklist paspoort'."
        noun="type"
        emptyText="Nog geen types."
        load={getBuggyTypes}
        create={(input) => createBuggyType(input.name)}
        update={(id, input) => renameBuggyType(id, input.name)}
        remove={deleteBuggyType}
        format={typeLabel}
        code={{ label: "Prefix", read: (type) => type.prefix, editable: false, maxLength: 2 }}
      />
      <ChecklistEditor />
    </>
  );
}
