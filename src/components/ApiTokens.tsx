"use client";

import { useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/Lang";
import type { ApiTokenMeta } from "@/lib/api-tokens";

/**
 * Works with Claude (Kap. 11, Stufe B): persönliche API-Tokens im
 * Profil verwalten. Das Klartext-Token erscheint genau einmal nach dem
 * Erstellen; danach zeigt die Liste nur Metadaten. Widerruf wirkt sofort.
 */
export default function ApiTokens() {
  const { lang } = useLang();
  const de = lang === "de";
  const [tokens, setTokens] = useState<ApiTokenMeta[]>([]);
  const [name, setName] = useState("Claude");
  const [fresh, setFresh] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/account/tokens");
      const data = await res.json();
      if (data.ok) setTokens(data.tokens);
    } catch {
      // Liste bleibt leer; Erstellen zeigt Fehler explizit.
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/account/tokens", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error ?? "Error");
      setFresh(data.token);
      await load();
    } catch {
      setError(
        de
          ? "Das Token konnte nicht erstellt werden."
          : "The token could not be created.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function revoke(id: string) {
    setBusy(true);
    try {
      await fetch("/api/account/tokens", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      await load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-3xl bg-panel p-6 sm:p-7">
      <h2 className="font-display text-lg font-semibold text-ink">
        Works with Claude
      </h2>
      <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-ink/65">
        {de
          ? "Verbinde deinen Assistenten (Claude / Muse) per persönlichem Token: Er liest deine Matches und den Status deiner Bewerbungen — nur lesend, nur deine Daten. Aktionen folgen später mit denselben Leitplanken wie in der App."
          : "Connect your assistant (Claude / Muse) with a personal token: it reads your matches and your application status — read-only, your data only. Actions come later with the same guardrails as in the app."}
      </p>

      {fresh && (
        <div className="mt-5 rounded-2xl bg-[#0a5c63]/[0.07] p-4">
          <p className="text-[15px] font-semibold text-ink">
            {de
              ? "Dein Token — wird nur dieses eine Mal gezeigt:"
              : "Your token — shown only this once:"}
          </p>
          <p className="mt-2 font-mono text-sm break-all text-ink">{fresh}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink/60">
            {de
              ? "Kopiere es jetzt in deinen Assistenten. Gespeichert wird bei Myulo nur ein Hash — verloren heißt: widerrufen und neu erstellen."
              : "Copy it into your assistant now. Myulo stores only a hash — if you lose it: revoke and create a new one."}
          </p>
          <button
            type="button"
            onClick={() => setFresh(null)}
            className="mt-3 inline-flex min-h-[36px] items-center rounded-full bg-ink px-4 text-[13px] font-semibold text-night"
          >
            {de ? "Verstanden" : "Got it"}
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          aria-label={de ? "Token-Name" : "Token name"}
          className="min-h-[44px] flex-1 rounded-full bg-ink/[0.04] px-4 text-[15px] text-ink outline-none placeholder:text-ink/40 focus:ring-2 focus:ring-[#0a5c63]/40 sm:max-w-[240px]"
          placeholder="Claude"
        />
        <button
          type="button"
          onClick={create}
          disabled={busy}
          className="inline-flex min-h-[44px] items-center rounded-full bg-[#0a5c63] px-5 text-[15px] font-semibold text-white transition hover:bg-[#0a5c63]/90 disabled:opacity-50"
        >
          {de ? "Token erstellen" : "Create token"}
        </button>
      </div>
      {error && (
        <p className="mt-3 text-sm text-error" role="alert">
          {error}
        </p>
      )}

      {tokens.length > 0 && (
        <ul className="mt-5 space-y-2.5">
          {tokens.map((t) => (
            <li
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-ink/[0.03] px-4 py-3"
            >
              <div>
                <p className="font-display text-[15px] font-semibold text-ink">
                  {t.name}
                </p>
                <p className="text-sm text-ink/55">
                  {de ? "Erstellt" : "Created"}{" "}
                  {new Date(t.createdAt).toLocaleDateString(de ? "de-DE" : "en-GB")}
                  {t.lastUsedAt
                    ? ` · ${de ? "zuletzt genutzt" : "last used"} ${new Date(t.lastUsedAt).toLocaleDateString(de ? "de-DE" : "en-GB")}`
                    : ` · ${de ? "noch nicht genutzt" : "not used yet"}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => revoke(t.id)}
                disabled={busy}
                className="inline-flex min-h-[36px] items-center rounded-full bg-ink/[0.06] px-4 text-[13px] font-semibold text-ink transition hover:bg-ink/[0.1] disabled:opacity-50"
              >
                {de ? "Widerrufen" : "Revoke"}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm leading-relaxed text-ink/55">
        {de
          ? "Endpunkte: GET /api/claude/matches und GET /api/claude/applications — mit „Authorization: Bearer <Token>“. Details in der Doku unter /docs/claude."
          : "Endpoints: GET /api/claude/matches and GET /api/claude/applications — with “Authorization: Bearer <token>”. Details in the docs at /docs/claude."}
      </p>
    </section>
  );
}
