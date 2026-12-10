import { Link } from "react-router-dom";
import Container from "@/components/Container";
import { organisation, organisationLabel } from "@/lib/organisation";
import styles from "./style.module.css";

interface Props {
  className?: string;
}

// Slim legal footer: organisation details and the privacy statement link.
export default function Footer({ className = "" }: Props) {
  const details = [
    `© ${new Date().getFullYear()} ${organisationLabel()}`,
    organisation.address,
    organisation.companyNumber && `Ondernemingsnummer ${organisation.companyNumber}`,
    organisation.rpr,
  ].filter(Boolean);

  return (
    <footer className={`${styles.footer} ${className}`}>
      <Container>
        <div className={styles.content}>
          <p>{details.join(" · ")}</p>
          <nav aria-label="Juridisch" className={styles.links}>
            <Link to="/privacy">Privacyverklaring</Link>
            {organisation.email && <a href={`mailto:${organisation.email}`}>Contact</a>}
          </nav>
        </div>
      </Container>
    </footer>
  );
}
