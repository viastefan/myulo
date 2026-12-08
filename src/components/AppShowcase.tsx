import Link from "next/link";
import Reveal from "@/components/Reveal";
import { LogoGlyph } from "@/components/LogoMark";


function AppIcon3D() {
  return (
    <div className="[perspective:900px]" aria-hidden="true">
      <div className="animate-float-slow">
        <div className="relative h-36 w-36 transition-transform duration-500 ease-out [transform:rotateX(10deg)_rotateY(-14deg)] hover:[transform:rotateX(4deg)_rotateY(-6deg)] sm:h-44 sm:w-44">
          {/* Korpus */}
          <div className="absolute inset-0 rounded-[27%] bg-gradient-to-br from-[#404046] via-[#1b1b1f] to-[#0a0a0b] shadow-[0_36px_60px_-18px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-14px_28px_rgba(0,0,0,0.35)] ring-1 ring-ink/15" />
          {/* Glanzlicht */}
          <div className="absolute inset-0 rounded-[27%] bg-[radial-gradient(ellipse_75%_55%_at_28%_12%,rgba(255,255,255,0.28),transparent_62%)]" />
          {/* Zeichen */}
          <div className="absolute inset-0 flex items-center justify-center">
            <LogoGlyph className="w-[58%] drop-shadow-[0_2px_5px_rgba(0,0,0,0.35)]" />
          </div>
          {/* Bodenschatten */}
          <div className="absolute -bottom-9 left-1/2 h-6 w-[78%] -translate-x-1/2 rounded-[100%] bg-black/55 blur-xl" />
        </div>
      </div>
    </div>
  );
}

function AppleGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.5.96 1.39 2.1 2.94 3.6 2.88 1.45-.06 2-.93 3.74-.93s2.24.93 3.77.9c1.56-.02 2.55-1.41 3.5-2.8 1.1-1.61 1.56-3.17 1.58-3.25-.03-.02-3.04-1.17-3.07-4.6ZM14.17 4.06c.8-.97 1.34-2.31 1.19-3.65-1.15.05-2.55.77-3.38 1.73-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.63Z" />
    </svg>
  );
}

const storeButtonClass =
  "flex min-h-[52px] items-center justify-center gap-3 rounded-xl bg-ink/[0.05] px-5 py-3 ring-1 ring-ink/15 transition hover:bg-ink/[0.09] hover:ring-ink/25 sm:justify-start";

export default function AppShowcase() {
  return (
    <section>
      <div className="shell py-20 sm:py-24">
        <Reveal>
          <div className="flex flex-col items-center gap-12 text-center sm:gap-14 lg:flex-row lg:text-left">
            <div className="shrink-0 pt-2 pb-8 lg:pl-4">
              <AppIcon3D />
            </div>
            <div className="max-w-2xl">
              <p className="text-[13px] font-semibold tracking-widest text-mist uppercase">
                Die Myulo-App
              </p>
              <h2 className="font-display t-h2 mt-4 font-medium text-ink">
                Myulo gibt es als App.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-mist">
                Matches prüfen, Entwurf freigeben, Profil pflegen – am Handy
                genauso wie am Desktop. Die Web-App zeigt den aktuellen
                Stand mit Demo-Daten, eine iOS-App ist geplant.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
                <Link href="/login" className={storeButtonClass}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-night ring-1 ring-ink/20">
                    <LogoGlyph tone="current" className="w-5" />
                  </span>
                  <span className="text-left">
                    <span className="block text-[11px] leading-tight font-medium tracking-wide text-fog uppercase">
                      Aktueller Stand
                    </span>
                    <span className="block text-base leading-snug font-semibold text-ink">
                      Web-App ansehen
                    </span>
                  </span>
                </Link>
                <Link href="/#warteliste" className={storeButtonClass}>
                  <AppleGlyph className="h-8 w-8 text-ink" />
                  <span className="text-left">
                    <span className="block text-[11px] leading-tight font-medium tracking-wide text-fog uppercase">
                      Laden im
                    </span>
                    <span className="block text-base leading-snug font-semibold text-ink">
                      App Store
                    </span>
                  </span>
                </Link>
              </div>
              <p className="mt-4 text-sm text-fog">
                Die iOS-App ist geplant. Über die Warteliste erfährst du,
                wenn es Neuigkeiten gibt.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
