import { LogoGlyph } from "@/components/LogoMark";

/**
 * Netzwerk-Mosaik (Design-Paket nach Nutzer-Vorbild, Dez. 2026):
 * Kreisförmige Portrait-Fotos, dazwischen Logo-Blasen der Plattformen,
 * eine Petrol-„+48"-Blase und die schwarze Myulo-Blase. Die Bildsprache
 * erzählt Myulos Kern: Menschen und Plattformen in einer Ansicht.
 *
 * Überarbeitung (Nutzer-Feedback 9. Dez. 2026): Die Verbindungslinien
 * im Hintergrund sind ersatzlos entfernt — sie erklärten sich nicht.
 * Alle Elemente sind neu positioniert und rechnerisch geprüft: Auf
 * keiner Breite (Mobil bis Desktop) überlappt etwas oder läuft aus
 * der Fläche; dafür gibt es zwei ruhige Anordnungen — eine volle für
 * Desktop, eine reduzierte für Mobil — statt einer gequetschten.
 *
 * Farbwelt bleibt Myulo: Lightmode, Petrol/Schwarz — die dunkle
 * Lila-Welt des Vorbilds wird bewusst NICHT übernommen.
 * Rein dekorativ (aria-hidden); die Aussage steht im Statement-Text
 * direkt unter dem Hero.
 */

const face = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=224&h=224&fit=crop&crop=faces`;

type Node =
  | { kind: "portrait"; img: string; x: number; y: number; size: number }
  | { kind: "logo"; logo: string; name: string; x: number; y: number }
  | { kind: "counter"; x: number; y: number; size: number }
  | { kind: "myulo"; x: number; y: number; size: number };

/** x/y = Mitte des Knotens in Prozent der Fläche. Positionen sind so
 *  gewählt, dass die Elemente auf jeder Breite Abstand halten —
 *  geprüft für Content-Breiten von 576 bis 1120 px (Desktop-Set)
 *  und 328 bis 560 px (Mobil-Set). */
const desktopNodes: Node[] = [
  { kind: "portrait", img: face("photo-1494790108377-be9c29b29330"), x: 9, y: 40, size: 96 },
  { kind: "logo", logo: "/logos/freelancermap.svg", name: "freelancermap", x: 24, y: 14 },
  { kind: "portrait", img: face("photo-1472099645785-5658abf4ff4e"), x: 17, y: 78, size: 72 },
  { kind: "counter", x: 36, y: 48, size: 86 },
  { kind: "portrait", img: face("photo-1519085360753-af0119f7cbe7"), x: 56, y: 30, size: 104 },
  { kind: "logo", logo: "/logos/malt.svg", name: "Malt", x: 44, y: 82 },
  { kind: "logo", logo: "/logos/upwork.svg", name: "Upwork", x: 76, y: 9 },
  { kind: "myulo", x: 63, y: 76, size: 60 },
  { kind: "portrait", img: face("photo-1544005313-94ddf0286df2"), x: 76, y: 52, size: 84 },
  { kind: "portrait", img: face("photo-1507003211169-0a1dd7228f2d"), x: 92, y: 30, size: 76 },
  { kind: "logo", logo: "/logos/gulp-wordmark.svg", name: "GULP", x: 88, y: 74 },
];

/** Reduzierte Mobil-Anordnung: weniger Elemente, großzügige Abstände. */
const mobileNodes: Node[] = [
  { kind: "portrait", img: face("photo-1494790108377-be9c29b29330"), x: 16, y: 30, size: 76 },
  { kind: "logo", logo: "/logos/freelancermap.svg", name: "freelancermap", x: 62, y: 10 },
  { kind: "counter", x: 34, y: 62, size: 78 },
  { kind: "portrait", img: face("photo-1519085360753-af0119f7cbe7"), x: 66, y: 44, size: 88 },
  { kind: "myulo", x: 84, y: 78, size: 56 },
  { kind: "logo", logo: "/logos/malt.svg", name: "Malt", x: 14, y: 88 },
];

function MosaicField({ nodes, className }: { nodes: Node[]; className: string }) {
  return (
    <div aria-hidden="true" className={`relative select-none ${className}`}>
      {nodes.map((n, i) => {
        const pos = {
          left: `${n.x}%`,
          top: `${n.y}%`,
          transform: "translate(-50%, -50%)",
        } as const;
        if (n.kind === "portrait") {
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={n.img}
              alt=""
              loading="lazy"
              style={{ ...pos, width: n.size, height: n.size }}
              className="card-shadow absolute rounded-full object-cover ring-4 ring-white"
            />
          );
        }
        if (n.kind === "logo") {
          return (
            <span
              key={i}
              style={pos}
              className="card-shadow absolute inline-flex items-center rounded-full bg-white px-3.5 py-2 ring-1 ring-ink/8"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={n.logo} alt="" loading="lazy" className="partner-logo-strong h-4 w-auto" />
            </span>
          );
        }
        if (n.kind === "counter") {
          return (
            <span
              key={i}
              style={{ ...pos, width: n.size, height: n.size }}
              className="card-shadow absolute flex items-center justify-center rounded-full bg-[#0a5c63] font-display text-[22px] font-semibold text-white"
            >
              +48
            </span>
          );
        }
        return (
          <span
            key={i}
            style={{ ...pos, width: n.size, height: n.size }}
            className="card-shadow absolute flex items-center justify-center rounded-full bg-ink"
          >
            <LogoGlyph tone="white" className="w-[54%]" />
          </span>
        );
      })}
    </div>
  );
}

export default function NetworkMosaic() {
  return (
    <>
      <MosaicField nodes={mobileNodes} className="h-[300px] sm:hidden" />
      <MosaicField nodes={desktopNodes} className="hidden h-[360px] sm:block" />
    </>
  );
}
