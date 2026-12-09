"use client";

import { useEffect } from "react";

/** Registriert den Service Worker (nur Production) — Voraussetzung dafür,
 *  dass Chrome/Android die App als installierbar anbietet und die
 *  Offline-Shell greift. iOS nutzt das Manifest + Apple-Touch-Icon. */
export default function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ohne SW bleibt die Seite voll nutzbar — nur nicht installierbar.
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
