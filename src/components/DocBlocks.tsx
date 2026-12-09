/** Einheitliche Bausteine der Docs- und Inhaltsseiten. */
export function DocTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-display t-page font-medium text-ink">{children}</h1>
  );
}

export function DocLead({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mist">
      {children}
    </p>
  );
}

export function DocSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-medium text-ink">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 leading-relaxed text-mist">
        {children}
      </div>
    </section>
  );
}
