import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Log in",
    description:
      "Log in to Myulo — your scored matches, applications and master profile in one view. New here? Join the waitlist.",
    path: "/login",
  }),
  robots: { index: false, follow: true },
};

export default function LoginLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
