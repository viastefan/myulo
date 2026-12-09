"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Match } from "@/lib/data";

/**
 * Der App-Chat als geteilter Zustand (Orchestration-Umbau): Die
 * Eingabeleiste (Layout) und die Chat-Ansicht (/app) teilen sich EINEN
 * Verlauf. Wer irgendwo in der App etwas eingibt, landet direkt im
 * Chat auf /app — der Verlauf überlebt den Seitenwechsel (und einen
 * Reload) über die Session.
 */

export type ChatEntry =
  | {
      id: string;
      kind: "msg";
      role: "user" | "assistant";
      text: string;
      source?: "claude" | "rule-based" | null;
      matchIds?: string[];
    }
  | { id: string; kind: "project"; matchId: string };

type ChatContextValue = {
  entries: ChatEntry[];
  busy: boolean;
  /** Projekte der Chat-Ansicht (von /app registriert) — für Karten. */
  projects: Match[];
  setProjects: (matches: Match[]) => void;
  /** Als erledigt markierte Projekte (aus der Chat-Ansicht). */
  doneIds: string[];
  markDone: (matchId: string) => void;
  send: (text: string) => void;
  explainProject: (matchId: string) => void;
  reset: () => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

const STORAGE_KEY = "myulo-chat-v1";

let seq = 0;
function nextId(): string {
  seq += 1;
  return `c${Date.now().toString(36)}-${seq}`;
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used inside ChatProvider");
  return ctx;
}

export default function ChatProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [projects, setProjectsState] = useState<Match[]>([]);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const busyRef = useRef(false);
  const entriesRef = useRef<ChatEntry[]>([]);
  entriesRef.current = entries;

  /* Verlauf aus der Session wiederherstellen (Reload-sicher). */
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          entries?: ChatEntry[];
          doneIds?: string[];
        };
        if (Array.isArray(parsed.entries)) setEntries(parsed.entries);
        if (Array.isArray(parsed.doneIds)) setDoneIds(parsed.doneIds);
      }
    } catch {
      // Ohne Speicher startet der Chat einfach leer.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ entries, doneIds }),
      );
    } catch {
      // Speichern ist optional.
    }
  }, [entries, doneIds, hydrated]);

  const setProjects = useCallback((matches: Match[]) => {
    setProjectsState(matches);
  }, []);

  const markDone = useCallback((matchId: string) => {
    setDoneIds((prev) =>
      prev.includes(matchId) ? prev : [...prev, matchId],
    );
  }, []);

  const explainProject = useCallback((matchId: string) => {
    setEntries((prev) => {
      if (
        prev.some((e) => e.kind === "project" && e.matchId === matchId)
      ) {
        return prev;
      }
      return [...prev, { id: nextId(), kind: "project", matchId }];
    });
  }, []);

  const reset = useCallback(() => {
    setEntries([]);
    setDoneIds([]);
  }, []);

  const send = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (text.length < 3 || busyRef.current) return;
      busyRef.current = true;
      setBusy(true);

      const history = entriesRef.current
        .filter((e) => e.kind === "msg")
        .slice(-8)
        .map((e) =>
          e.kind === "msg"
            ? { role: e.role, content: e.text }
            : { role: "user" as const, content: "" },
        );

      setEntries((prev) => [
        ...prev,
        { id: nextId(), kind: "msg", role: "user", text },
      ]);

      // Wer irgendwo in der App schreibt, landet direkt im Chat.
      if (pathname !== "/app") {
        router.push("/app");
      }

      void (async () => {
        try {
          const res = await fetch("/api/assistant", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ prompt: text, history }),
          });
          const data = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            answer?: string;
            source?: "claude" | "rule-based";
            matchIds?: string[];
            error?: string;
          };
          if (res.ok && data.ok && data.answer) {
            setEntries((prev) => [
              ...prev,
              {
                id: nextId(),
                kind: "msg",
                role: "assistant",
                text: data.answer as string,
                source: data.source ?? null,
                matchIds: data.matchIds ?? [],
              },
            ]);
          } else {
            setEntries((prev) => [
              ...prev,
              {
                id: nextId(),
                kind: "msg",
                role: "assistant",
                text:
                  data.error ??
                  "That didn't work just now. Please try again.",
              },
            ]);
          }
        } catch {
          setEntries((prev) => [
            ...prev,
            {
              id: nextId(),
              kind: "msg",
              role: "assistant",
              text: "No connection to the server. Please try again in a moment.",
            },
          ]);
        } finally {
          busyRef.current = false;
          setBusy(false);
        }
      })();
    },
    [pathname, router],
  );

  const value = useMemo<ChatContextValue>(
    () => ({
      entries,
      busy,
      projects,
      setProjects,
      doneIds,
      markDone,
      send,
      explainProject,
      reset,
    }),
    [entries, busy, projects, setProjects, doneIds, markDone, send, explainProject, reset],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
