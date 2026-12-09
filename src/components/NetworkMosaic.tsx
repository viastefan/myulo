import { LogoGlyph } from "@/components/LogoMark";

/**
 * Netzwerk-Mosaik (Design-Paket nach Nutzer-Vorbild, Dez. 2026):
 * Kreisförmige Portrait-Fotos, durch feine Linien verbunden,
 * dazwischen Logo-Blasen der Plattformen, eine Petrol-„+48"-Blase
 * und die schwarze Myulo-Blase. Die Bildsprache erzählt Myulos Kern:
 * Menschen und Plattformen, in einer Ansicht verbunden.
 *
 * Farbwelt bleibt Myulo: Lightmode, Petrol/Schwarz — die dunkle
 * Lila-Welt des Vorbilds wird bewusst NICHT übernommen.
 * Rein dekorativ (aria-hidden); die Aussage steht im Statement-Text
 * direkt unter dem Hero.
 */

const face = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=224&h=224&fit=crop&crop=faces`;

type Node =
  | { kind: "portrait"; img: string; x: number; y: number; size: number; hideMobile?: boolean }
  | { kind: "logo"; logo: string; name: string; x: number; y: number; hideMobile?: boolean }
  | { kind: "counter"; x: number; y: number; size: number }
  | { kind: "myulo"; x: number; y: number; size: number };

/** x/y = Mitte des Knotens in Prozent der Fläche. */
const nodes: Node[] = [
  { kind: "portrait", img: face("photo-1494790108377-be9c29b29330"), x: 8, y: 34, size: 92 },
  { kind: "logo", logo: "/logos/freelancermap.svg", name: "freelancermap", x: 20, y: 10 },
  { kind: "portrait", img: face("photo-1472099645785-5658abf4ff4e"), x: 23, y: 66, size: 70 },
  { kind: "counter", x: 36, y: 38, size: 84 },
  { kind: "portrait", img: face("photo-1519085360753-af0119f7cbe7"), x: 51, y: 26, size: 110 },
  { kind: "logo", logo: "/logos/malt.svg", name: "Malt", x: 45, y: 76 },
  { kind: "logo", logo: "/logos/upwork.svg", name: "Upwork", x: 66, y: 10, hideMobile: true },
  { kind: "myulo", x: 60, y: 72, size: 58 },
  { kind: "portrait", img: face("photo-1544005313-94ddf0286df2"), x: 71, y: 58, size: 82 },
  { kind: "portrait", img: face("photo-1507003211169-0a1dd7228f2d"), x: 90, y: 28, size: 74, hideMobile: true },
  { kind: "logo", logo: "/logos/gulp-wordmark.svg", name: "GULP", x: 84, y: 70, hideMobile: true },
];

/** Verbindungslinien zwischen den Knoten-Mitten (von-Index → zu-Index),
 *  als ruhige Bögen statt gerader Striche. */
const links: Array<[number, number]> = [
  [0, 1], [0, 2], [2, 3], [3, 4], [4, 6], [4, 8], [8, 7], [7, 5],
  [2, 5], [8, 9], [9, 10], [8, 10], [1, 4], [3, 5],
];

function curve(a: Node, b: Node): string {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 - 4;
  return `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
}

export default function NetworkMosaic() {
  return (
    <div
      aria-hidden="true"
      className="relative h-[290px] select-none sm:h-[330px]"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {links.map(([a, b], i) => (
          <path
            key={i}
            d={curve(nodes[a], nodes[b])}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            vectorEffect="non-scaling-stroke"
            className="text-ink/[0.13]"
          />
        ))}
      </svg>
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
              className={`card-shadow absolute rounded-full object-cover ring-4 ring-white ${n.hideMobile ? "hidden sm:block" : ""}`}
            />
          );
        }
        if (n.kind === "logo") {
          return (
            <span
              key={i}
              style={pos}
              className={`card-shadow absolute items-center rounded-full bg-white px-3.5 py-2 ring-1 ring-ink/8 ${n.hideMobile ? "hidden sm:inline-flex" : "inline-flex"}`}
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
