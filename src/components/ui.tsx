import type { ReactNode } from "react";
import Link from "next/link";

/**
 * UI-Primitive des Masterbrand-Systems (Tokens/Klassen in globals.css):
 * Button (Pill, NIE Outline), Card (Panel + radius-card), Skeleton und
 * EmptyState. Neue UI baut auf diesen Bausteinen statt auf Einzelklassen.
 */

type ButtonVariant = "primary" | "petrol" | "soft";

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  petrol: "btn-petrol",
  soft: "btn-soft",
};

type ButtonProps = {
  variant?: ButtonVariant;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
};

/** Pill-Button in einer der drei Marken-Varianten; mit href als Link. */
export function Button({
  variant = "primary",
  href,
  type = "button",
  disabled,
  onClick,
  className = "",
  children,
  ariaLabel,
}: ButtonProps) {
  const cls = `btn press min-h-[44px] px-5 text-[15px] ${variantClass[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cls}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

/** Ruhige Karten-Fläche: Panel, Karten-Radius, dezenter Schatten. */
export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`card p-5 sm:p-6 ${className}`}>{children}</div>;
}

/** Lade-Platzhalter: ruhige Linien/Blöcke in Panel-Farbe, pulsierend. */
export function Skeleton({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`card animate-pulse p-5 sm:p-6 ${className}`} aria-hidden="true">
      <div className="h-4 w-2/5 rounded-full bg-ink/10" />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="mt-3 h-3.5 rounded-full bg-ink/[0.07]"
          style={{ width: `${88 - i * 14}%` }}
        />
      ))}
    </div>
  );
}

/** Leerer Zustand: runder Icon-Platzhalter, Headline, ein Satz, Aktion. */
export function EmptyState({
  title,
  text,
  action,
  className = "",
}: {
  title?: string;
  text: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`card flex flex-col items-center px-6 py-12 text-center ${className}`}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-petrol/10">
        <span className="h-3 w-3 rounded-full bg-petrol" aria-hidden="true" />
      </span>
      {title && (
        <p className="font-display mt-4 text-[17px] font-semibold text-ink">
          {title}
        </p>
      )}
      <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-mist">
        {text}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
