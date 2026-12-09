import Link from "next/link";
import Reveal from "@/components/Reveal";
import { LogoGlyph } from "@/components/LogoMark";
import { AppleGlyph } from "@/components/InstallButton";
import { getLang } from "@/lib/i18n";

/**
 * App-Abschnitt mit dem Glas-Homescreen-Visual (wiedergefunden im
 * Workspace, media-generation-myulo-p13-homescreen): iPhone-Homescreen
 * mit App-Icons, wie durch Glas weichgezeichnet — davor in der Mitte
 * das schwarze Myulo-App-Icon, scharf herausgehoben. Das Bild wurde
 * für Post 13 erzeugt, aber nie auf der Website eingebaut; seit dem
 * Desktop-Paket (9. Dez. 2026) steht es hier als Abschnitts-Visual.
 */

const storeButtonClass =
  "inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-ink/[0.06] px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/[0.1] sm:justify-start";

export default async function AppShowcase() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <section>
      <div className="shell py-20 sm:py-24">
        <Reveal>
          <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-16">
            {/* Visual: Glas-Homescreen mit herausgehobenem Myulo-Icon */}
            <div className="shrink-0 lg:pl-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/myulo-homescreen.webp"
                alt={
                  de
                    ? "iPhone-Homescreen hinter Glas — das schwarze Myulo-App-Icon steht scharf in der Mitte"
                    : "An iPhone home screen behind glass — the black Myulo app icon stands sharp in the centre"
                }
                width={1120}
                height={2240}
                loading="lazy"
                className="card-shadow mx-auto h-[420px] w-auto rounded-[32px] ring-1 ring-ink/10 sm:h-[500px]"
              />
            </div>
            <div className="max-w-2xl">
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
          </div>
        </Reveal>
      </div>
    </section>
  );
}
