import type { Metadata } from "next";
import LegalShell, {
  LegalSection,
  LegalMailLink,
} from "@/components/LegalShell";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Imprint",
  description:
    "Imprint of Myulo, a project by Stefan Dirnberger (forma.si). The legal text itself is in German, as required.",
  path: "/impressum",
});

export default function ImpressumPage() {
  return (
    <LegalShell title="Imprint">
      <LegalSection title="Anbieter">
        <p>
          Stefan Dirnberger
          <br />
          Lindenstr. 15
          <br />
          84036 Kumhausen
          <br />
          Deutschland
        </p>
        <p>Myulo ist ein Projekt von forma.si.</p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          E-Mail: <LegalMailLink />
        </p>
      </LegalSection>

      <LegalSection title="Responsible for the content">
        <p>Stefan Dirnberger, Anschrift wie oben.</p>
      </LegalSection>

      <LegalSection title="Hinweis zu Plattform-Namen">
        <p>
          GULP, freelancermap, Malt, freelance.de, Upwork und Fiverr sind
          Marken der jeweiligen Inhaber. Ihre Nennung auf dieser Website
          beschreibt ausschließlich, dass Myulo mit Projekt-Alerts dieser
          Plattformen arbeitet – es besteht keine Partnerschaft und keine
          Empfehlung durch die Plattformen.
        </p>
      </LegalSection>
    </LegalShell>
  );
}
