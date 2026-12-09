import Link from "next/link";
import { Fragment } from "react";
import { slugify } from "@/lib/blog";

/**
 * Kleiner, sicherer Markdown-Renderer für Blog-Beiträge (Überschriften,
 * Absätze, Listen, Zitate, fett, kursiv, Links, Code) — dasselbe Prinzip
 * wie der Renderer des forma-si-Ratgebers, in den Myulo-Tokens gesetzt:
 * Fließtext in mist, Betonungen und Überschriften in ink, Zitat-Linie in
 * Burgund.
 */
function inline(text: string, key = 0): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = key;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2])
      out.push(
        <strong key={k++} className="font-medium text-ink">
          {m[2]}
        </strong>,
      );
    else if (m[3]) out.push(<em key={k++}>{m[3]}</em>);
    else if (m[4])
      out.push(
        <code
          key={k++}
          className="rounded-md bg-panel px-1.5 py-0.5 font-mono text-[0.88em] text-ink"
        >
          {m[4]}
        </code>,
      );
    else if (m[5]) {
      const href = m[6];
      out.push(
        href.startsWith("/") ? (
          <Link
            key={k++}
            href={href}
            className="text-ink underline decoration-fog/60 underline-offset-4 hover:decoration-ink"
          >
            {m[5]}
          </Link>
        ) : (
          <a
            key={k++}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-ink underline decoration-fog/60 underline-offset-4 hover:decoration-ink"
          >
            {m[5]}
          </a>
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function BlogMarkdown({ source }: { source: string }) {
  const blocks = source.split(/\n{2,}/);
  return (
    <div className="space-y-5 text-[16.5px] leading-[1.65] font-normal text-mist">
      {blocks.map((b, i) => {
        const t = b.trim();
        if (t.startsWith("### ")) {
          const x = t.slice(4);
          return (
            <h3
              key={i}
              id={slugify(x)}
              className="scroll-mt-24 pt-3 text-[18px] font-medium tracking-[-0.01em] text-ink"
            >
              {x}
            </h3>
          );
        }
        if (t.startsWith("## ")) {
          const x = t.slice(3);
          return (
            <h2
              key={i}
              id={slugify(x)}
              className="scroll-mt-24 pt-6 text-[24px] leading-tight font-medium tracking-[-0.03em] text-ink"
            >
              {x}
            </h2>
          );
        }
        if (t.startsWith("> "))
          return (
            <blockquote key={i} className="border-l-2 border-berry pl-4 text-ink">
              {inline(t.replace(/^> /gm, ""))}
            </blockquote>
          );
        const lines = t.split("\n");
        if (lines.every((l) => /^- /.test(l)))
          return (
            <ul key={i} className="list-disc space-y-2 pl-5 marker:text-fog">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.slice(2))}</li>
              ))}
            </ul>
          );
        if (lines.every((l) => /^\d+\. /.test(l)))
          return (
            <ol key={i} className="list-decimal space-y-2 pl-5 marker:text-fog">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>
              ))}
            </ol>
          );
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && " "}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
