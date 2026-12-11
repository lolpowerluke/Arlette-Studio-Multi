import {Link, useParams} from "react-router-dom";
import {getBuggy, getCompatibleBuggies, getFeatures, getRelatedBuggies, getSettings} from "@/api";
import type {Buggy, Feature, Settings} from "@/api/types";
import BuggyCard from "@/components/BuggyCard";
import BuggyFrame from "@/components/BuggyFrame";
import BackButton from "@/components/BackButton";
import ErrorPage from "@/components/ErrorPage";
import {ApiError} from "@/api/client";
import Container from "@/components/Container";
import ImageAlbum from "@/components/ImageAlbum";
import {PeriodPanel} from "./RentalForm";
import {useRentalForm} from "./useRentalForm";
import {useApi} from "@/hooks/useApi";
import {formatEuros} from "@/lib/format";
import {
    formatWeight,
    publicStatusLabels,
    statusChipClass,
    typeLabel,
} from "@/lib/labels";
import { monthlyPrice } from "@/lib/rental";
import s from "./style.module.css";

export default function ProductPage() {
    const {id} = useParams();
    const buggyId = Number(id);
    const valid = Number.isInteger(buggyId) && buggyId > 0;

    const {data: buggy, errorKind, loading, retry} = useApi(
        () =>
            valid
                ? getBuggy(buggyId)
                : Promise.reject(new ApiError(404, "NOT_FOUND", "Buggy niet gevonden")),
        [buggyId, valid],
    );
    const {data: related} = useApi(
        () => (valid ? getRelatedBuggies(buggyId) : Promise.resolve([])),
        [buggyId, valid],
    );
    const {data: compatible} = useApi(
        () => (valid ? getCompatibleBuggies(buggyId) : Promise.resolve([])),
        [buggyId, valid],
    );
    const {data: settings} = useApi(getSettings, []);
    const {data: features} = useApi(getFeatures, []);

    if (errorKind === "notFound") {
        return (
            <ErrorPage
                kind="notFound"
                title="Buggy niet gevonden"
                text="Deze buggy bestaat niet (meer) of is uit de catalogus gehaald."
                homeTo="/catalogus"
                homeLabel="Naar catalogus"
            />
        );
    }
    if (errorKind) return <ErrorPage kind={errorKind} onRetry={retry} homeTo="/catalogus" homeLabel="Naar catalogus"/>;

    if (loading || !buggy) {
        return (
            <main>
                <Container>
                    <BackButton to="/catalogus" label="Terug"/>
                    <p className={s.message}>Buggy laden…</p>
                </Container>
            </main>
        );
    }

    return (
        <BuggyDetail
            key={buggy.id}
            buggy={buggy}
            settings={settings}
            features={features}
            compatible={compatible}
            related={related}
        />
    );
}

interface DetailProps {
    buggy: Buggy;
    settings: Settings | null;
    features: Feature[] | null;
    compatible: Buggy[] | null;
    related: Buggy[] | null;
}

function BuggyDetail({buggy, settings, compatible, related}: DetailProps) {
    const bufferDays = settings?.bufferDays ?? 0;
    // Used by the commented-out "Kenmerken Buggy" block below; add `features` back to the props above when re-enabling.
    // const buggyFeatures = features?.filter((feature) => buggy.features.includes(feature.id)) ?? [];
    const form = useRentalForm(buggy, settings);

    return (
        <main>
            <Container>
                <div className={s.back}>
                    <BackButton to="/catalogus" label="Terug"/>
                </div>

                <div className={s.layout}>
                    <section className={s.details} aria-label={`${buggy.name} details`}>
                        <div className={s.gallery}>
                            <BuggyFrame src={buggy.images[0]} alt={buggy.name}/>
                            {buggy.images.length > 1 && <ImageAlbum images={buggy.images.slice(1)} alt={buggy.name}/>}
                        </div>
                        {settings && (
                            <p className={s.notice} role="note">
                                <strong>Opgelet:</strong> U kunt alleen een startdatum kiezen die {bufferDays} dagen
                                vanaf vandaag ligt. Deze marge zorgt ervoor dat alles soepel verloopt.
                            </p>
                        )}
                        <dl className={s.specs}>
                            {/*<div>*/}
                            {/*    <dt>Type:</dt>*/}
                            {/*    <dd>{typeLabel(buggy.type)}</dd>*/}
                            {/*</div>*/}
                            {/*<div>*/}
                            {/*    <dt>Merk:</dt>*/}
                            {/*    <dd>{buggy.brand}</dd>*/}
                            {/*</div>*/}
                            {/*{buggy.model && (*/}
                            {/*    <div>*/}
                            {/*        <dt>Model:</dt>*/}
                            {/*        <dd>{buggy.model}</dd>*/}
                            {/*    </div>*/}
                            {/*)}*/}
                            {/*{buggy.color && (*/}
                            {/*    <div>*/}
                            {/*        <dt>Kleur:</dt>*/}
                            {/*        <dd>{colorLabels[buggy.color]}</dd>*/}
                            {/*    </div>*/}
                            {/*)}*/}
                            {/*{buggy.seatType && (*/}
                            {/*    <div>*/}
                            {/*        <dt>Zitje:</dt>*/}
                            {/*        <dd>{seatTypeLabels[buggy.seatType]}</dd>*/}
                            {/*    </div>*/}
                            {/*)}*/}
                            <div>
                                <dt>Max gewicht:</dt>
                                <dd>{formatWeight(buggy.maxWeightKg)}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className={s.info} aria-label="Reserveer deze buggy">
                        <header className={s.title}>
                            <h1>{buggy.name}</h1>
                            <p>{[buggy.brand, buggy.model].filter(Boolean).join(" ")}</p>
                            {buggy.status !== "beschikbaar" && (
                                <span className={`chip ${statusChipClass[buggy.status]}`}>
                  {publicStatusLabels[buggy.status]}
                </span>
                            )}
                            {buggy.pricePerDay !== undefined && buggy.pricePerDay > 0 && (
                                <p className={s.price}>€ {formatEuros(monthlyPrice(buggy.pricePerDay))} per maand</p>
                            )}
                        </header>
                        {buggy.description && <p className={s.description}>{buggy.description}</p>}
                        <p className={s.excluded} role="note">
                            <strong>Niet inbegrepen:</strong> accessoires en adapters
                        </p>
                        {/* TODO: re-enable "Kenmerken Buggy" once the design is confirmed (built to the December 2026 design). */}
                        {/*{buggyFeatures.length > 0 && (*/}
                        {/*    <section className={s.features}>*/}
                        {/*        <h2>Kenmerken Buggy</h2>*/}
                        {/*        <ul>*/}
                        {/*            {buggyFeatures.map((feature) => (*/}
                        {/*                <li key={feature.id}>{feature.label}</li>*/}
                        {/*            ))}*/}
                        {/*        </ul>*/}
                        {/*    </section>*/}
                        {/*)}*/}

                        {compatible && compatible.length > 0 && (
                            <section className={s.features}>
                                <h2>Past met</h2>
                                <ul>
                                    {compatible.map((other) => (
                                        <li key={other.id}>
                                            <Link to={`/buggy/${other.id}`}>
                                                {other.name} ({typeLabel(other.type).toLowerCase()})
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </section>

                    <section className={s.rental} aria-label="Huurperiode kiezen">
                        {settings ? (
                            <PeriodPanel form={form}/>
                        ) : (
                            <p className={s.message}>Instellingen laden…</p>
                        )}
                    </section>
                </div>
            </Container>

            {related && related.length > 0 && (
                <section className={s.related} aria-label="Zie ook">
                    <Container>
                        <h2>Zie ook</h2>
                        <div className="cardGrid">
                            {related.map((other) => <BuggyCard key={other.id} buggy={other}/>)}
                        </div>
                    </Container>
                </section>
            )}
        </main>
    );
}
