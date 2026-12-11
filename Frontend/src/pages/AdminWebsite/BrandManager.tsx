import { createBrand, deleteBrand, getBrands, updateBrand } from "@/api";
import NamedListManager from "./NamedListManager";

/** "Merken": the admin-managed brand list behind the BuggyForm brand dropdown. */
export default function BrandManager() {
  return (
    <NamedListManager
      id="brands"
      title="Merken"
      hint="De lijst in het merk-keuzemenu van een buggy. Een nieuwe naam wordt ook op alle buggy’s van dat merk aangepast; een merk dat nog gebruikt wordt kan niet verwijderd worden. De afkorting (3 tekens) komt in de code van nieuwe buggy’s; leeg laten = automatisch."
      noun="merk"
      emptyText="Nog geen merken."
      load={getBrands}
      create={(input) => createBrand(input.name, input.short)}
      update={(id, input) => updateBrand(id, input.name, input.short)}
      remove={deleteBrand}
      code={{ label: "Afkorting", read: (brand) => brand.short, editable: true, maxLength: 3 }}
    />
  );
}
