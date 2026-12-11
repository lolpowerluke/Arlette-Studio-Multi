import {Link} from "react-router-dom";
import BackButton from "@/components/BackButton";
import Container from "@/components/Container";
import Footer from "@/components/Footer";
import {organisation, organisationLabel} from "@/lib/organisation";
import s from "./style.module.css";

// Public privacy statement (GDPR art. 13). Keep it in step with what the app
// really stores: see "Open issues (GDPR / AVG)" in TASKS.md.
// TODO(client): legal basis, retention and host are not confirmed yet.

/** A detail from organisation.ts, or a visible placeholder while it is empty. */
function Fill({value}: { value: string }) {
    return value ? <>{value}</> : <mark className={s.todo}>nog in te vullen</mark>;
}

export default function PrivacyPage() {
    // Back goes to the previous page in the app. Opened in a new tab (the cart links
    // here with target="_blank") there is no app history, so fall back to start.
    const hasHistory = (window.history.state?.idx ?? 0) > 0;

    return (
        <div className={s.page}>
            <header className={s.top}>
                <Container>
                    <Link to="/" aria-label="Arlette — naar start">
                        <img src="/assets/logo_small.svg" alt="Arlette-logo"/>
                    </Link>
                </Container>
            </header>

            <main className={s.main}>
                <Container>
                    <article className={s.article}>
                        <div className={s.back}>
                            <BackButton label="Terug" to={hasHistory ? undefined : "/"}/>
                        </div>
                        <h1>Privacyverklaring</h1>
                        <p className={s.lead}>
                            Deze website wordt gebruikt door vrijwilligers en beheerders van {organisationLabel()} om
                            buggy's uit te lenen aan gezinnen. Hier lees je welke persoonsgegevens we daarvoor
                            bijhouden,
                            waarom, hoe lang, en welke rechten je hebt.
                        </p>
                        <h2>Wie is verantwoordelijk?</h2>
                        <p>
                            {organisationLabel()}, <Fill value={organisation.address}/>, ondernemingsnummer{" "}
                            <Fill value={organisation.companyNumber}/> (<Fill value={organisation.rpr}/>). Vragen over
                            je
                            gegevens stuur je naar{" "}
                            {organisation.email
                                ? <a href={`mailto:${organisation.email}`}>{organisation.email}</a>
                                : <Fill value=""/>}
                            .
                        </p>

                        <h2>Welke gegevens houden we bij?</h2>
                        <h3>Gezinnen die een buggy lenen</h3>
                        <p>
                            Naam, e-mailadres en telefoonnummer, welke buggy en de periode van de uitleen. Een
                            vrijwilliger
                            vult dit in samen met jou. Tot de reservering geplaatst is, staan deze gegevens ook
                            tijdelijk in
                            de browser van die vrijwilliger; ze worden daar gewist zodra de reservering geplaatst is of
                            de
                            vrijwilliger uitlogt.
                        </p>
                        <h3>Vrijwilligers</h3>
                        <p>Voornaam, achternaam, gemeente, een foto (als je die opgeeft) en je inlogcode.</p>
                        <h3>Beheerders</h3>
                        <p>Voornaam, achternaam, e-mailadres en een versleuteld wachtwoord.</p>

                        <h2>Waarvoor en op welke basis?</h2>
                        <ul>
                            <li>
                                <strong>Uitleningen opvolgen</strong>: weten wie welke buggy heeft, wanneer die terug
                                moet en
                                je kunnen contacteren als er iets is. Basis: de uitleenovereenkomst met jou
                                (art. 6.1.b AVG).
                            </li>
                            <li>
                                <strong>Accounts van vrijwilligers en beheerders</strong>: inloggen en bijhouden wie een
                                reservering plaatste. Basis: ons gerechtvaardigd belang om de werking te organiseren
                                (art. 6.1.f AVG).
                            </li>
                        </ul>
                        <p>We gebruiken je gegevens niet voor reclame en verkopen ze niet.</p>

                        <h2>Wie krijgt je gegevens?</h2>
                        <p>
                            Alleen vrijwilligers en beheerders die inloggen. De website draait bij een hostingbedrijf
                            dat de
                            gegevens binnen de Europese Economische Ruimte (EER) voor ons bewaart (verwerker):{" "}
                            <Fill value={organisation.host}/>. Via diezelfde verwerker sturen we e-mails over je
                            reservering (bevestiging, ophalen, terugbrengen) naar jou, naar Arlette en naar de
                            babytheek van je vrijwilliger; die babytheek krijgt daarvoor je naam, contactgegevens en welke buggy je
                            leent. We geven ze aan niemand anders door en gebruiken geen
                            geautomatiseerde besluitvorming.
                        </p>

                        <h2>Hoe lang bewaren we ze?</h2>
                        <ul>
                            <li>Gegevens van een uitleen: <Fill value={organisation.retention}/>.</li>
                            <li>Accounts van vrijwilligers en beheerders: tot een beheerder je account verwijdert; je
                                foto wordt dan mee verwijderd.
                            </li>
                        </ul>

                        <h2>Cookies, lokale opslag en tracking</h2>
                        <p>
                            We gebruiken één cookie, <code>sid</code>, om je ingelogd te houden. Die blijft maximaal 7
                            dagen geldig en wordt gewist als je uitlogt. Daarnaast bewaart de browser van een
                            vrijwilliger tijdelijk de reservering die hij of zij aan het invullen is (lokale opslag),
                            tot die geplaatst is of de vrijwilliger uitlogt. Beide zijn nodig om de website te laten
                            werken, dus we vragen er geen toestemming voor. We gebruiken geen analytics, geen
                            advertentiecookies en laden niets van andere websites (ook geen lettertypes).
                        </p>

                        <h2>Je rechten</h2>
                        <p>
                            Je mag vragen welke gegevens we over je hebben, ze laten verbeteren of verwijderen, de
                            verwerking
                            laten beperken, er bezwaar tegen maken, of ze in een gangbaar formaat krijgen. Stuur je
                            vraag naar
                            het adres hierboven; we antwoorden binnen een maand.
                        </p>
                        <p>
                            Ben je niet tevreden, dan kun je een klacht indienen bij de Gegevensbeschermingsautoriteit,
                            Drukpersstraat 35, 1000 Brussel, <a
                            href="https://www.gegevensbeschermingsautoriteit.be">gegevensbeschermingsautoriteit.be</a>.
                        </p>

                        <h2>Beveiliging</h2>
                        <p>
                            De website werkt alleen over een versleutelde verbinding, wachtwoorden worden versleuteld
                            opgeslagen en alleen ingelogde gebruikers zien de gegevens van uitleningen.
                        </p>

                        <p className={s.updated}>Laatst bijgewerkt: december 2026.</p>
                    </article>
                </Container>
            </main>

            <Footer/>
        </div>
    );
}
