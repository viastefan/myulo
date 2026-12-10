"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { LogoGlyph } from "@/components/LogoMark";

/**
 * Netzwerk-Mosaik (Design-Paket nach Nutzer-Vorbild, Dez. 2026):
 * Kreisförmige Portrait-Fotos, dazwischen die Plattform-Logos —
 * seit der Nutzer-Korrektur vom 9. Dez. 2026 (22:56 Uhr) stehen sie
 * FREI auf der Fläche, ohne Blase/Container/Hintergrund — dazu die
 * Akzent-„+48"-Blase und die Myulo-Glyphe, ebenfalls frei.
 * Die Bildsprache erzählt Myulos Kern: Menschen und Plattformen in
 * einer Ansicht.
 *
 * Verdichtung (Nutzer-Korrektur 9. Dez. 2026, 20:31 Uhr): Die Kreise
 * sind jetzt KLEINER und stehen ENGER zusammen (Positionen zur Mitte
 * hin komprimiert, Durchmesser × 0,78) — kein breites Auseinander-
 * laufen mehr. Jedes Element schwebt mit eigener Dauer (stärker
 * gestreut als früher, ~4–13 s), und auf dem Desktop ziehen die
 * Kreise sanft zur Maus: Wer mit dem Zeiger über das Mosaik fährt,
 * sammelt die Blasen in seiner Nähe ein Stück zu sich heran; beim
 * Wegfahren lassen sie wieder los (träge Transition auf der Hülle,
 * .mosaic-node in globals.css). prefers-reduced-motion und
 * Touch-Geräte: alles statisch.
 *
 * Die Positionen unten sind die gerechneten, überlappungsfreien
 * Ausgangspositionen (Bounding-Box über die effektiven Radien inkl.
 * Animations-Amplitude); Kompression + Verkleinerung erhalten die
 * Abstände (kleinster Paar-Abstand bleibt positiv, siehe Rechnung im
 * Stand davor). Rein dekorativ (aria-hidden). Foto-Quellen:
 * MOSAIC-SOURCES.md im Repo.
 */

const face = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=224&h=224&fit=crop&crop=faces`;

/** Float-Parameter je Knoten: Amplitude (px), Dauer (s), Verzögerung (s). */
type FloatSpec = { amp: number; dur: number; delay: number };

type Node =
  | { kind: "portrait"; img: string; x: number; y: number; size: number; f: FloatSpec }
  | { kind: "mini"; img: string; x: number; y: number; size: number; f: FloatSpec }
  | { kind: "logo"; logo: string; logoLight?: string; name: string; x: number; y: number; size: number; f: FloatSpec }
  | { kind: "counter"; x: number; y: number; size: number; f: FloatSpec }
  | { kind: "myulo"; x: number; y: number; size: number; f: FloatSpec };

/** x/y = Mitte des Knotens in Prozent der Fläche (Ausgangs-Anordnung). */
const desktopNodes: Node[] = [
  { kind: "portrait", img: face("photo-1494790108377-be9c29b29330"), x: 10.9, y: 33, size: 104, f: { amp: 6, dur: 5.6, delay: 0 } },
  { kind: "portrait", img: face("photo-1519085360753-af0119f7cbe7"), x: 49.2, y: 35.2, size: 96, f: { amp: 5, dur: 9.3, delay: -2.9 } },
  { kind: "portrait", img: face("photo-1438761681033-6461ffad8d80"), x: 10, y: 64.3, size: 92, f: { amp: 7, dur: 8.9, delay: -5.8 } },
  { kind: "portrait", img: face("photo-1544005313-94ddf0286df2"), x: 90.7, y: 64.6, size: 88, f: { amp: 5, dur: 8.5, delay: -2.7 } },
  { kind: "portrait", img: face("photo-1506794778202-cad84cf45f1d"), x: 90.9, y: 13.1, size: 84, f: { amp: 6, dur: 8.1, delay: -5.6 } },
  { kind: "portrait", img: face("photo-1534528741775-53994a69daeb"), x: 54.4, y: 62.2, size: 80, f: { amp: 5, dur: 7.7, delay: -2.5 } },
  { kind: "portrait", img: face("photo-1573496359142-b8d87734a5a2"), x: 54.7, y: 87.9, size: 76, f: { amp: 6, dur: 7.3, delay: -5.4 } },
  { kind: "portrait", img: face("photo-1560250097-0b93528c311a"), x: 18.8, y: 88, size: 72, f: { amp: 5, dur: 6.9, delay: -2.3 } },
  { kind: "portrait", img: face("photo-1507003211169-0a1dd7228f2d"), x: 86.2, y: 89.1, size: 68, f: { amp: 5, dur: 6.5, delay: -5.2 } },
  { kind: "logo", logo: "/logos/freelancermap.svg", logoLight: "/logos/freelancermap-light.svg", name: "freelancermap", x: 27.7, y: 12.9, size: 92, f: { amp: 4, dur: 6.1, delay: -2.1 } },
  { kind: "logo", logo: "/logos/upwork.svg", name: "Upwork", x: 72.2, y: 12.6, size: 88, f: { amp: 5, dur: 5.7, delay: -5 } },
  { kind: "logo", logo: "/logos/gulp-wordmark.svg", logoLight: "/logos/gulp-wordmark-light.svg", name: "GULP", x: 36.8, y: 87.6, size: 88, f: { amp: 4, dur: 9.4, delay: -1.9 } },
  { kind: "logo", logo: "/logos/malt.svg", name: "Malt", x: 86.3, y: 38.7, size: 84, f: { amp: 5, dur: 9, delay: -4.8 } },
  { kind: "logo", logo: "/logos/freelance-de-wordmark.png", logoLight: "/logos/freelance-de-wordmark-light.png", name: "freelance.de", x: 72.1, y: 63.1, size: 84, f: { amp: 4, dur: 8.6, delay: -1.7 } },
  { kind: "logo", logo: "/logos/fiverr.svg", name: "Fiverr", x: 30.4, y: 38.2, size: 80, f: { amp: 5, dur: 8.2, delay: -4.6 } },
  { kind: "counter", x: 29.5, y: 63.7, size: 88, f: { amp: 6, dur: 7.8, delay: -1.5 } },
  { kind: "myulo", x: 70.5, y: 88, size: 64, f: { amp: 5, dur: 7.4, delay: -4.4 } },
  { kind: "mini", img: face("photo-1539571696357-5a69c17a67c6"), x: 48, y: 13, size: 46, f: { amp: 3, dur: 7, delay: -1.3 } },
  { kind: "mini", img: face("photo-1517841905240-472988babdf9"), x: 5.5, y: 88.2, size: 44, f: { amp: 4, dur: 6.6, delay: -4.2 } },
  { kind: "mini", img: face("photo-1524504388940-b1c1722653e1"), x: 7.6, y: 10.4, size: 42, f: { amp: 3, dur: 6.2, delay: -1.1 } },
  { kind: "mini", img: face("photo-1580489944761-15a19d654956"), x: 71, y: 38, size: 40, f: { amp: 4, dur: 5.8, delay: -4 } },
  { kind: "mini", img: face("photo-1607746882042-944635dfe10e"), x: 42.3, y: 70.2, size: 38, f: { amp: 3, dur: 9.5, delay: -0.9 } },
  { kind: "mini", img: face("photo-1595152772835-219674b2a8a6"), x: 60.8, y: 22.4, size: 36, f: { amp: 3, dur: 9.1, delay: -3.8 } },
  { kind: "mini", img: face("photo-1547425260-76bcadfb4f2c"), x: 58, y: 6.5, size: 34, f: { amp: 3, dur: 8.8, delay: -0.7 } },
  { kind: "mini", img: face("photo-1552058544-f2b08422138a"), x: 62.5, y: 47, size: 34, f: { amp: 3, dur: 7.9, delay: -3.6 } },
  { kind: "mini", img: face("photo-1519699047748-de8e457a634e"), x: 41.5, y: 53, size: 34, f: { amp: 3, dur: 9.2, delay: -1.4 } },
  { kind: "mini", img: face("photo-1520813792240-56fc4a3765a7"), x: 20.5, y: 50, size: 34, f: { amp: 3, dur: 8.4, delay: -4.9 } },
  { kind: "mini", img: face("photo-1492562080023-ab3db95bfbce"), x: 40, y: 20, size: 34, f: { amp: 3, dur: 7.6, delay: -2.8 } },
  { kind: "mini", img: face("photo-1531384441138-2736e62e0919"), x: 79, y: 77, size: 34, f: { amp: 3, dur: 8.1, delay: -5.5 } },
];

/** Mobil-Anordnung: weniger Elemente als Desktop, aber ebenfalls reich. */
const mobileNodes: Node[] = [
  { kind: "portrait", img: face("photo-1494790108377-be9c29b29330"), x: 19, y: 15.1, size: 84, f: { amp: 5, dur: 5.6, delay: 0 } },
  { kind: "portrait", img: face("photo-1519085360753-af0119f7cbe7"), x: 68.9, y: 63.5, size: 80, f: { amp: 6, dur: 9.3, delay: -2.9 } },
  { kind: "portrait", img: face("photo-1438761681033-6461ffad8d80"), x: 14.2, y: 44.6, size: 72, f: { amp: 5, dur: 8.9, delay: -5.8 } },
  { kind: "portrait", img: face("photo-1544005313-94ddf0286df2"), x: 51.1, y: 87.2, size: 68, f: { amp: 5, dur: 8.5, delay: -2.7 } },
  { kind: "portrait", img: face("photo-1506794778202-cad84cf45f1d"), x: 86.2, y: 88.1, size: 64, f: { amp: 4, dur: 8.1, delay: -5.6 } },
  { kind: "logo", logo: "/logos/freelancermap.svg", logoLight: "/logos/freelancermap-light.svg", name: "freelancermap", x: 53, y: 13.4, size: 80, f: { amp: 4, dur: 7.7, delay: -2.5 } },
  { kind: "logo", logo: "/logos/malt.svg", name: "Malt", x: 85.2, y: 39.6, size: 76, f: { amp: 4, dur: 7.3, delay: -5.4 } },
  { kind: "logo", logo: "/logos/gulp-wordmark.svg", logoLight: "/logos/gulp-wordmark-light.svg", name: "GULP", x: 34.4, y: 65, size: 76, f: { amp: 5, dur: 6.9, delay: -2.3 } },
  { kind: "logo", logo: "/logos/upwork.svg", name: "Upwork", x: 85.8, y: 13.1, size: 72, f: { amp: 4, dur: 6.5, delay: -5.2 } },
  { kind: "counter", x: 48.9, y: 40.9, size: 78, f: { amp: 5, dur: 6.1, delay: -2.1 } },
  { kind: "myulo", x: 23.4, y: 90.4, size: 56, f: { amp: 4, dur: 5.7, delay: -5 } },
  { kind: "mini", img: face("photo-1517841905240-472988babdf9"), x: 91.5, y: 69.1, size: 38, f: { amp: 3, dur: 9.4, delay: -1.9 } },
  { kind: "mini", img: face("photo-1580489944761-15a19d654956"), x: 15, y: 75.1, size: 36, f: { amp: 3, dur: 9, delay: -4.8 } },
  { kind: "mini", img: face("photo-1607746882042-944635dfe10e"), x: 69.4, y: 27.4, size: 34, f: { amp: 3, dur: 8.6, delay: -1.7 } },
  { kind: "mini", img: face("photo-1541101767792-f9b2b1c4f127"), x: 7, y: 62, size: 32, f: { amp: 3, dur: 8.3, delay: -1.2 } },
  { kind: "mini", img: face("photo-1489424731084-a5d8b219a5bb"), x: 92.5, y: 56, size: 32, f: { amp: 3, dur: 7.8, delay: -4.4 } },
  { kind: "mini", img: face("photo-1529626455594-4ff0802cfb7e"), x: 29.5, y: 32, size: 32, f: { amp: 3, dur: 9.3, delay: -2.6 } },
  { kind: "mini", img: face("photo-1488161628813-04466f872be2"), x: 7, y: 84.5, size: 32, f: { amp: 3, dur: 8.7, delay: -5.1 } },
];

/* Verdichtung (Nutzer-Korrektur): Positionen zur Flächenmitte hin
   zusammenziehen und alle Durchmesser verkleinern; die Schwebe-Dauern
   zusätzlich je Knoten spreizen, damit nichts im Gleichschritt läuft. */
const SHRINK = 0.78;
const PULL_X = 0.84;
const PULL_Y = 0.86;

function condense(nodes: Node[]): Node[] {
  return nodes.map((n, i) => ({
    ...n,
    x: 50 + (n.x - 50) * PULL_X,
    y: 50 + (n.y - 50) * PULL_Y,
    size: Math.round(n.size * SHRINK),
    f: {
      amp: n.f.amp,
      dur: Math.round(n.f.dur * (0.82 + ((i * 37) % 55) / 100) * 10) / 10,
      delay: n.f.delay,
    },
  }));
}

function floatStyle(n: Node): CSSProperties {
  return {
    "--float-amp": `${n.f.amp}px`,
    "--float-dur": `${n.f.dur}s`,
    "--float-delay": `${n.f.delay}s`,
  } as CSSProperties;
}

function NodeInner({ n }: { n: Node }) {
  const style = floatStyle(n);
  if (n.kind === "portrait") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={n.img}
        alt=""
        loading="lazy"
        style={style}
        className="mosaic-float card-shadow block h-full w-full rounded-full object-cover ring-1 ring-ink/10"
      />
    );
  }
  if (n.kind === "mini") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={n.img}
        alt=""
        loading="lazy"
        style={style}
        className="mosaic-float card-shadow block h-full w-full rounded-full object-cover opacity-55 ring-1 ring-ink/10"
      />
    );
  }
  if (n.kind === "logo") {
    return (
      /* Logos stehen FREI auf der Fläche — kein Container, kein
         Hintergrund, kein Ring (Nutzer-Regel 9. Dez. 2026, 22:56 Uhr).
         Dunkle Wortmarken tauschen im Darkmode gegen ihre helle
         Fassung (.logo-swap in globals.css). */
      <span
        style={style}
        className="mosaic-float logo-swap flex h-full w-full items-center justify-center"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={n.logo}
          alt=""
          loading="lazy"
          className={`partner-logo-strong h-auto w-full ${n.logoLight ? "logo-dark-v" : ""}`}
        />
        {n.logoLight && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={n.logoLight}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="partner-logo-strong logo-light-v h-auto w-full"
          />
        )}
      </span>
    );
  }
  if (n.kind === "counter") {
    return (
      <span
        style={{ ...style, fontSize: Math.round(n.size * 0.25) }}
        className="mosaic-float card-shadow flex h-full w-full items-center justify-center rounded-full bg-berry font-display font-semibold text-white"
      >
        +48
      </span>
    );
  }
  return (
    /* Auch die Myulo-Glyphe steht frei — keine weiße Blase dahinter. */
    <span
      style={style}
      className="mosaic-float flex h-full w-full items-center justify-center"
    >
      <LogoGlyph tone="blue" className="w-[62%]" />
    </span>
  );
}

/**
 * Ein Mosaik-Feld mit Maus-Anziehung: Die Hüllen (.mosaic-node) tragen
 * die Position; ein rAF-Loop zieht Knoten im Umkreis des Zeigers
 * träge zu ihm hin (max. ~16 px, näher = stärker) und lässt sie beim
 * Verlassen wieder los. Nur Feinzeiger + volle Motion.
 */
function MosaicField({ nodes, className }: { nodes: Node[]; className: string }) {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<{
    mouse: { x: number; y: number } | null;
    offsets: { x: number; y: number }[];
    raf: number;
  }>({ mouse: null, offsets: nodes.map(() => ({ x: 0, y: 0 })), raf: 0 });

  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return;
    }
    const st = stateRef.current;
    const RADIUS = 280;
    const PULL = 17;

    const tick = () => {
      const rect = field.getBoundingClientRect();
      const wrappers = field.querySelectorAll<HTMLElement>("[data-node]");
      let settled = st.mouse === null;
      wrappers.forEach((w, i) => {
        const cur = st.offsets[i];
        let tx = 0;
        let ty = 0;
        if (st.mouse) {
          const cx = (nodes[i].x / 100) * rect.width;
          const cy = (nodes[i].y / 100) * rect.height;
          const dx = st.mouse.x - cx;
          const dy = st.mouse.y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < RADIUS) {
            const s = (1 - dist / RADIUS) * PULL;
            tx = (dx / dist) * s;
            ty = (dy / dist) * s;
          }
        }
        cur.x += (tx - cur.x) * 0.075;
        cur.y += (ty - cur.y) * 0.075;
        if (Math.abs(cur.x) > 0.05 || Math.abs(cur.y) > 0.05 || st.mouse) {
          settled = false;
        }
        w.style.setProperty("--mx", `${cur.x.toFixed(1)}px`);
        w.style.setProperty("--my", `${cur.y.toFixed(1)}px`);
      });
      if (!settled) {
        st.raf = requestAnimationFrame(tick);
      } else {
        st.raf = 0;
      }
    };
    const kick = () => {
      if (!st.raf) st.raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const rect = field.getBoundingClientRect();
      st.mouse = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      kick();
    };
    const onLeave = () => {
      st.mouse = null;
      kick();
    };
    field.addEventListener("pointermove", onMove, { passive: true });
    field.addEventListener("pointerleave", onLeave);
    return () => {
      field.removeEventListener("pointermove", onMove);
      field.removeEventListener("pointerleave", onLeave);
      if (st.raf) cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={fieldRef} aria-hidden="true" className={`relative select-none ${className}`}>
      {nodes.map((n, i) => (
        <span
          key={i}
          data-node
          className="mosaic-node absolute block"
          style={{
            left: `${n.x}%`,
            top: `${n.y}%`,
            width: n.size,
            height: n.size,
          }}
        >
          <NodeInner n={n} />
        </span>
      ))}
    </div>
  );
}

export default function NetworkMosaic() {
  /* Website-Update 10. Dez. 2026: Feldhöhe reduziert (Desktop 410→340,
     Mobil 370→315) — das Mosaik steht ruhiger und kompakter unter der
     Produkt-Ansicht; die Knoten-Positionen (zur Mitte verdichtet)
     bleiben unverändert und passen in die neue Höhe. */
  return (
    <>
      <MosaicField nodes={condense(mobileNodes)} className="h-[315px] sm:hidden" />
      <MosaicField nodes={condense(desktopNodes)} className="hidden h-[340px] sm:block" />
    </>
  );
}
