// Who runs this site. The footer and the privacy page read from here.
// Belgian company law (WVV art. 2:20) requires a legal person's website to show
// its name, legal form, registered office, company number and RPR court.
// TODO(client): fill in the real details; empty fields are left out of the
// footer and shown as "nog in te vullen" on the privacy page.
export const organisation = {
  name: "Arlette",
  legalForm: "VZW", // e.g. "vzw"
  address: "", // registered office
  companyNumber: "", // ondernemingsnummer, e.g. "0123.456.789"
  rpr: "", // e.g. "RPR Antwerpen, afdeling Antwerpen"
  email: "", // contact for help and privacy requests
  host: "", // hosting provider (processor), e.g. the company behind arch-box.net
  retention: "", // how long rental data is kept, e.g. "12 maanden na het terugbrengen"
};

/** "Arlette vzw" when the legal form is known, else just the name. */
export function organisationLabel(): string {
  return [organisation.name, organisation.legalForm].filter(Boolean).join(" ");
}
