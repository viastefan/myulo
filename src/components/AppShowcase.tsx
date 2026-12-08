import Link from "next/link";
import Reveal from "@/components/Reveal";
import { LogoGlyph } from "@/components/LogoMark";
import { AppleGlyph } from "@/components/InstallButton";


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

const storeButtonClass =
  "inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-ink/[0.05] px-4 py-2 text-sm font-medium text-ink ring-1 ring-ink/15 transition hover:bg-ink/[0.09] hover:ring-ink/25 sm:justify-start";

export default function AppShowcase() {
  return (
    <section>
      <div className="shell py-16 sm:py-20">
        <Reveal>
          <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:gap-14">
            <div className="shrink-0 pt-2 lg:pl-4">
              <AppIcon3D />
            </div>
            <div className="max-w-2xl">
              <h2 className="font-display t-h2 font-semibold text-ink">
                Not placement. Infrastructure.
              </h2>
              <p className="lead mt-4 text-mist">
                One profile, every platform, scored matches with a
                reason — you approve, on your phone as on your desktop.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link href="/login" className={storeButtonClass}>
                  <LogoGlyph tone="current" className="h-[16px] w-auto" />
                  <span>View the web app</span>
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
