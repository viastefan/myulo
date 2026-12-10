"use client";

import { useState } from "react";
import { useLang } from "@/components/Lang";
import type { Bi } from "@/lib/i18n";

/**
 * Tutorial-Videos (Paket 2, Nutzer-Vorgabe 9. Dez. 2026): drei kleine,
 * hochwertige Video-Container auf der Startseite — echte Menschen als
 * Poster (Thumbnails aus den Videos selbst), Klick spielt das Video
 * direkt im Container ab (kein Autoplay, kein Ton von allein).
 * Die Dateien liefert der Tutorial-Strang: public/tutorials/
 * video1-3.mp4 + poster1-3.jpg.
 */

const videos: { src: string; poster: string; title: Bi; note: Bi }[] = [
  {
    src: "/tutorials/video1.mp4",
    poster: "/tutorials/poster1.jpg",
    title: { de: "Profil in 60 Sekunden", en: "Your profile in 60 seconds" },
    note: {
      de: "Lebenslauf hochladen — die KI baut dein Profil.",
      en: "Upload your CV — the AI builds your profile.",
    },
  },
  {
    src: "/tutorials/video2.mp4",
    poster: "/tutorials/poster2.jpg",
    title: { de: "Matches & Score verstehen", en: "Matches & score, explained" },
    note: {
      de: "Warum ein Projekt zu dir passt — mit Begründung.",
      en: "Why a project fits you — with the reason written out.",
    },
  },
  {
    src: "/tutorials/video3.mp4",
    poster: "/tutorials/poster3.jpg",
    title: { de: "Der Agent bewirbt sich", en: "The agent applies for you" },
    note: {
      de: "Entwürfe prüfen, Leitplanken setzen, loslassen.",
      en: "Review drafts, set guardrails, let go.",
    },
  },
];

function VideoCard({
  video,
  label,
}: {
  video: (typeof videos)[number];
  label: string;
}) {
  const { lang } = useLang();
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="group">
      <div className="card-shadow relative aspect-video overflow-hidden rounded-[20px] bg-panel ring-1 ring-ink/10 transition duration-500 group-hover:ring-ink/20">
        {playing ? (
          <video
            src={video.src}
            poster={video.poster}
            controls
            autoPlay
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`${label}: ${video.title[lang]}`}
            className="block h-full w-full cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.poster}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
            />
            {/* Ruhiger Play-Knopf: Glas-Pille, wird bei Hover minimal größer */}
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="glass flex h-11 w-11 items-center justify-center rounded-full text-ink transition duration-500 group-hover:scale-110">
                <svg
                  viewBox="0 0 24 24"
                  className="ml-0.5 h-4 w-4"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 5.5v13l11-6.5-11-6.5Z" />
                </svg>
              </span>
            </span>
            <span className="absolute right-3.5 bottom-3.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              Tutorial
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-3.5 px-1">
        <span className="font-display block text-[15px] font-medium text-ink">
          {video.title[lang]}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-fog">
          {video.note[lang]}
        </span>
      </figcaption>
    </figure>
  );
}

export default function TutorialVideos() {
  const { lang } = useLang();
  const de = lang === "de";
  return (
    /* Website-Update 10. Dez. 2026: Die Video-Reihe läuft jetzt in
       einer schmaleren Bühne (max-w-5xl statt voller Shell-Breite) —
       die Container sind deutlich kleiner und die Sektion liest sich
       als ruhige Zwischenstation statt als zweite Produkt-Bühne.
       Click-to-Play und alle Funktionen unverändert. */
    <div className="mx-auto grid max-w-5xl gap-7 sm:grid-cols-3 sm:gap-6">
      {videos.map((v) => (
        <VideoCard
          key={v.src}
          video={v}
          label={de ? "Tutorial abspielen" : "Play tutorial"}
        />
      ))}
    </div>
  );
}
