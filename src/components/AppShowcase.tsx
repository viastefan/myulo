import Link from "next/link";
import Reveal from "@/components/Reveal";
import AppPreview from "@/components/AppPreview";
import { LogoGlyph } from "@/components/LogoMark";
import { AppleGlyph } from "@/components/InstallButton";
import { getLang } from "@/lib/i18n";

/**
 * App-Abschnitt (Ausbau Paket 2, Nutzer-Vorgabe 9. Dez. 2026): Die
 * App steht jetzt auf echten Geräten — ein fotorealistisches MacBook
 * (CSS-Gerät: Aluminium-Korpus, schwarze Blende, dezenter Glanz) mit
 * der ECHTEN App als Screen (Screenshot der Matches-Ansicht, keine
 * Fake-UI), daneben das iPhone mit dem Glas-Homescreen-Visual.
 * Darüber der unveränderte Aussagen-Block mit den Store-Buttons.
 * Seit 10. Dez. 2026 ist der Screen interaktiv (AppPreview): Hover/Tap
 * wechselt zwischen Matches- und Job-Detail-Screenshot, Klick → /app.
 */

const storeButtonClass =
  "inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-ink/[0.06] px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/[0.12] sm:justify-start";

export default async function AppShowcase() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <section>
      <div className="shell py-20 sm:py-24">
        <Reveal>
          <div className="max-w-3xl">
            <h2 className="font-display t-h2 font-medium text-ink">
              {de
                ? "Keine Vermittlung. Infrastruktur — ein Profil, jede Plattform, bewertete Matches mit Begründung. Der Agent bewirbt sich."
                : "Not placement. Infrastructure — one profile, every platform, scored matches with a reason. The agent applies."}
            </h2>
            <p className="t-sub mt-6 text-mist">
              {de
                ? "Myulo liegt als Web-App auf deinem Homescreen — kein Download, kein Warten auf einen Store. Öffnen, Matches ansehen, den Agenten arbeiten lassen."
                : "Myulo sits on your home screen as a web app — no download, no waiting for a store. Open it, see your matches, let the agent work."}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/login" className={storeButtonClass}>
                <LogoGlyph tone="brand" className="h-[16px] w-auto" />
                <span>{de ? "Web-App ansehen" : "View the web app"}</span>
              </Link>
              <Link href="/#warteliste" className={storeButtonClass}>
                <AppleGlyph className="h-[17px] w-[17px] -translate-y-px text-ink" />
                <span>App Store</span>
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Geräte-Bühne: MacBook mit der echten App, iPhone daneben */}
        <Reveal delay={140}>
          <div className="relative mt-14 sm:mt-16">
            <AppPreview de={de} />
            {/* iPhone mit Glas-Homescreen — steht rechts vor dem MacBook */}
            <div className="absolute right-0 -bottom-8 hidden w-[21%] max-w-[190px] min-w-[130px] lg:block xl:right-[3%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/myulo-homescreen.webp"
                alt={
                  de
                    ? "iPhone-Homescreen hinter Glas — das Myulo-App-Icon in der Mitte"
                    : "An iPhone home screen behind glass — the Myulo app icon in the centre"
                }
                width={1120}
                height={2240}
                loading="lazy"
                className="card-shadow h-auto w-full rounded-[30px] ring-1 ring-ink/15"
              />
            </div>
          </div>
          {/* Mobil: das iPhone-Visual unter dem MacBook statt daneben */}
          <div className="mt-10 flex justify-center lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/myulo-homescreen.webp"
              alt={
                de
                  ? "iPhone-Homescreen hinter Glas — das Myulo-App-Icon in der Mitte"
                  : "An iPhone home screen behind glass — the Myulo app icon in the centre"
              }
              width={1120}
              height={2240}
              loading="lazy"
              className="card-shadow h-[380px] w-auto rounded-[30px] ring-1 ring-ink/10 sm:h-[440px]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
