type ScribbleProps = {
  className?: string;
};

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** Geschwungene Marker-Unterstreichung unter einem Schlüsselwort. */
export function ScribbleUnderline({ className = "" }: ScribbleProps) {
  return (
    <svg viewBox="0 0 300 26" className={`scribble ${className}`} {...base}>
      <path
        d="M5 15 C 55 7, 110 21, 165 12 C 215 4, 265 10, 295 12"
        pathLength={1}
        strokeWidth={6}
      />
      <path
        d="M14 21 C 80 15, 190 22, 282 17"
        pathLength={1}
        strokeWidth={3.5}
        opacity={0.55}
      />
    </svg>
  );
}

/** Handgezeichneter Pfeil, zeigt nach unten rechts (per Klasse spiegelbar). */
export function ScribbleArrow({ className = "" }: ScribbleProps) {
  return (
    <svg viewBox="0 0 120 120" className={`scribble ${className}`} {...base}>
      <path
        d="M16 8 C 58 26, 98 48, 90 92"
        pathLength={1}
        strokeWidth={5.5}
      />
      <path d="M68 82 L 90 96 L 104 74" pathLength={1} strokeWidth={5.5} />
    </svg>
  );
}

/** Lockerer Marker-Ring, z. B. um eine Score-Zahl oder ein Wort. */
export function ScribbleCircle({ className = "" }: ScribbleProps) {
  return (
    <svg viewBox="0 0 120 120" className={`scribble ${className}`} {...base}>
      <path
        d="M61 7 C 96 5, 115 31, 112 63 C 109 97, 87 115, 55 112 C 25 109, 7 89, 9 57 C 11 27, 31 9, 66 8"
        pathLength={1}
        strokeWidth={5}
      />
    </svg>
  );
}

/** Vierstrahl-Sternchen als Akzent. */
export function ScribbleStar({ className = "" }: ScribbleProps) {
  return (
    <svg viewBox="0 0 48 48" className={`scribble ${className}`} {...base}>
      <path
        d="M24 4 L 28.5 19.5 L 44 24 L 28.5 28.5 L 24 44 L 19.5 28.5 L 4 24 L 19.5 19.5 Z"
        pathLength={1}
        strokeWidth={3}
      />
    </svg>
  );
}

/** Handgezeichnetes Häkchen. */
export function ScribbleCheck({ className = "" }: ScribbleProps) {
  return (
    <svg viewBox="0 0 48 36" className={`scribble ${className}`} {...base}>
      <path d="M4 19 L 17 30 L 44 5" pathLength={1} strokeWidth={5.5} />
    </svg>
  );
}
