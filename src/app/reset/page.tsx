import { redirect } from "next/navigation";

/**
 * Der Passwort-Reset ist Geschichte: Seit dem passwortlosen Login
 * (9. Dez. 2026) gibt es keine Passwörter mehr — alte Reset-Links
 * landen deshalb sauber auf der Anmeldeseite, wo der Login per
 * E-Mail-Code läuft.
 */
export default function ResetPage() {
  redirect("/login");
}
