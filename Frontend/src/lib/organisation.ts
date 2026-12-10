// footer and shown as "nog in te vullen" on the privacy page.
export const organisation = {
  name: "vzw Arlette",
  legalForm: "VZW", // e.g. "vzw"
  address: " Mundo-B, Edinburgstraat 26, 1050 Elsene",
  companyNumber: "0758492290",
  rpr: "RPR Brussel",
  email: "info@arlette.brussels",
  host: "Combell nv, Skaldenstraat 121, 9042 Gent (ondernemingsnummer 0541.977.701)",
  retention: " 24 maanden na het terugbrengen",
};

/** "Arlette vzw" when the legal form is known, else just the name. */
export function organisationLabel(): string {
  return [organisation.name, organisation.legalForm].filter(Boolean).join(" ");
}