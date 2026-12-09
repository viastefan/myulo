import Link from "next/link";
import Reveal from "@/components/Reveal";
import { LogoGlyph } from "@/components/LogoMark";
import { AppleGlyph } from "@/components/InstallButton";
import { getLang } from "@/lib/i18n";


function AppIcon3D() {
  return (
    <div className="[perspective:900px]" aria-hidden="true">
      <div>
        <div className="relative h-36 w-36 transition-transform duration-500 ease-out [transform:rotateX(10deg)_rotateY(-14deg)] hover:[transform:rotateX(4deg)_rotateY(-6deg)] sm:h-44 sm:w-44">
          {/* Korpus */}
          <div className="absolute inset-0 rounded-[27%] bg-gradient-to-br from-white via-white to-[#ececea] shadow-[0_36px_60px_-18px_rgba(10,10,10,0.4),inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-14px_28px_rgba(10,10,10,0.07)] ring-1 ring-ink/10" />
          {/* Glanzlicht */}
          <div className="absolute inset-0 rounded-[27%] bg-[radial-gradient(ellipse_75%_55%_at_28%_12%,rgba(255,255,255,0.5),transparent_62%)]" />
          {/* Zeichen */}
          <div className="absolute inset-0 flex items-center justify-center">
            <LogoGlyph tone="petrol" className="w-[58%]" />
          </div>
          {/* Bodenschatten */}
          <div className="absolute -bottom-9 left-1/2 h-6 w-[78%] -translate-x-1/2 rounded-[100%] bg-black/35 blur-xl" />
        </div>
      </div>
    </div>
  );
}

const storeButtonClass =
  "inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-ink/[0.06] px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/[0.1] sm:justify-start";

export default async function AppShowcase() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <section>
      <div className="shell py-20 sm:py-24">
        <Reveal>
          <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-14">
            <div className="shrink-0 pt-2 lg:pl-4">
              <AppIcon3D />
            </div>
            <div className="max-w-2xl">
              <h2 className="font-display t-h2 font-medium text-ink">
                {de
                  ? "Keine Vermittlung. Infrastruktur — ein Profil, jede Plattform, bewertete Matches mit Begründung. Der Agent bewirbt sich."
                  : "Not placement. Infrastructure — one profile, every platform, scored matches with a reason. The agent applies."}
              </h2>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/login" className={storeButtonClass}>
                  <LogoGlyph tone="petrol" className="h-[16px] w-auto" />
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
