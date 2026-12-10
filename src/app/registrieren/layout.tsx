import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Create your account",
    description:
      "Create your Myulo account in under a minute: your name and four short sentences become your master profile — every job scored against it.",
    path: "/registrieren",
  }),
  robots: { index: false, follow: true },
};

export default function RegisterLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
