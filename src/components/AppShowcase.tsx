import Link from "next/link";
import Reveal from "@/components/Reveal";

/**
 * Das Myulo-Zeichen (Herz-M), als SVG-Pfad aus der Logo-Maske getract –
 * bewusst kein PNG, damit es in jeder Größe scharf bleibt.
 */
const M_PATH =
  "M15.0 -0.2 L198.0 -0.5 L210.0 2.0 L220.0 5.9 L238.0 16.9 L251.0 28.2 L263.3 41.0 L283.2 66.0 L316.5 112.0 L332.8 131.0 L346.0 142.1 L352.0 145.3 L359.0 147.5 L366.0 145.4 L374.0 141.0 L380.0 136.3 L390.3 126.0 L404.1 109.0 L443.5 55.0 L465.0 30.5 L482.0 15.7 L491.0 9.8 L503.0 3.9 L513.0 0.7 L521.0 -0.5 L699.0 -0.5 L705.0 0.1 L712.7 4.0 L717.2 10.0 L719.3 22.0 L719.3 547.0 L718.3 556.0 L715.5 562.0 L711.0 566.4 L705.0 568.9 L408.6 569.0 L452.0 538.4 L496.0 505.3 L526.0 480.3 L550.0 457.7 L573.6 431.0 L588.2 410.0 L599.4 388.0 L604.1 375.0 L607.1 363.0 L608.9 351.0 L609.4 334.0 L608.4 320.0 L606.5 309.0 L603.4 298.0 L598.1 285.0 L592.3 275.0 L585.6 266.0 L575.0 255.4 L566.0 248.6 L554.0 241.7 L543.0 236.9 L529.0 232.5 L515.0 229.5 L485.0 226.8 L469.0 227.6 L459.0 229.7 L447.0 233.7 L438.0 237.9 L419.0 250.7 L381.9 283.0 L372.0 289.2 L363.0 292.4 L359.0 292.9 L351.0 291.3 L341.0 286.2 L329.0 277.0 L302.0 252.8 L290.0 243.8 L280.0 237.7 L263.0 230.7 L242.0 226.9 L226.0 227.0 L203.0 229.5 L182.0 234.7 L164.0 241.9 L151.0 249.6 L140.0 258.5 L128.8 271.0 L120.8 284.0 L113.7 302.0 L110.7 315.0 L109.0 334.0 L109.5 351.0 L112.6 369.0 L116.7 382.0 L122.6 396.0 L132.6 414.0 L144.7 431.0 L158.0 446.7 L175.0 464.4 L192.1 480.0 L238.0 517.4 L309.8 569.0 L16.0 569.5 L9.0 567.3 L6.0 565.3 L1.7 560.0 L-0.5 553.0 L-0.5 16.0 L0.7 11.0 L4.5 5.0 L9.0 1.7 L14.2 0.0 Z";

function AppIcon3D() {
  return (
    <div className="[perspective:900px]" aria-hidden="true">
      <div className="animate-float-slow">
        <div className="relative h-36 w-36 transition-transform duration-500 ease-out [transform:rotateX(10deg)_rotateY(-14deg)] hover:[transform:rotateX(4deg)_rotateY(-6deg)] sm:h-44 sm:w-44">
          {/* Korpus */}
          <div className="absolute inset-0 rounded-[27%] bg-gradient-to-br from-marine-2 via-marine to-[#14263f] shadow-[0_36px_60px_-18px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-14px_28px_rgba(0,0,0,0.35)] ring-1 ring-white/15" />
          {/* Glanzlicht */}
          <div className="absolute inset-0 rounded-[27%] bg-[radial-gradient(ellipse_75%_55%_at_28%_12%,rgba(255,255,255,0.28),transparent_62%)]" />
          {/* Zeichen */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              viewBox="-2 -2 724 574"
              className="w-[58%] drop-shadow-[0_2px_5px_rgba(0,0,0,0.35)]"
              fill="#ffffff"
              fillRule="evenodd"
              aria-hidden="true"
            >
              <path d={M_PATH} />
            </svg>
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
  "flex items-center gap-3 rounded-xl bg-white/[0.05] px-5 py-3 ring-1 ring-white/15 transition hover:bg-white/[0.09] hover:ring-white/25";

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
              <p className="text-[13px] font-semibold tracking-widest text-steel uppercase">
                Die Myulo-App
              </p>
              <h2 className="font-display t-h2 mt-4 font-medium text-white">
                Myulo gibt es als App.
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-mist">
                Matches prüfen, Entwurf freigeben, Profil pflegen – am Handy
                genauso wie am Desktop. Die Web-App läuft heute schon, die
                iOS-App folgt.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3.5 lg:justify-start">
                <Link href="/login" className={storeButtonClass}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-marine ring-1 ring-white/20">
                    <svg
                      viewBox="-2 -2 724 574"
                      className="w-5"
                      fill="#ffffff"
                      fillRule="evenodd"
                      aria-hidden="true"
                    >
                      <path d={M_PATH} />
                    </svg>
                  </span>
                  <span className="text-left">
                    <span className="block text-[11px] leading-tight font-medium tracking-wide text-fog uppercase">
                      Jetzt verfügbar
                    </span>
                    <span className="block text-base leading-snug font-semibold text-white">
                      Web-App öffnen
                    </span>
                  </span>
                </Link>
                <Link href="/#warteliste" className={storeButtonClass}>
                  <AppleGlyph className="h-8 w-8 text-white" />
                  <span className="text-left">
                    <span className="block text-[11px] leading-tight font-medium tracking-wide text-fog uppercase">
                      Laden im
                    </span>
                    <span className="block text-base leading-snug font-semibold text-white">
                      App Store
                    </span>
                  </span>
                </Link>
              </div>
              <p className="mt-4 text-sm text-fog">
                iOS-App folgt – trag dich auf der Warteliste ein und erfahre
                es zuerst.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
