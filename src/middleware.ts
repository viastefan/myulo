import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * /favicon.ico ist als Route nicht registrierbar (reservierter Metadata-
 * Dateiname) und als Binärdatei nicht im Repo — deshalb hier auf das
 * generierte PNG-Icon (/icon) umschreiben. Nur für diese eine URL aktiv.
 */
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/favicon.ico") {
    const url = request.nextUrl.clone();
    url.pathname = "/icon";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/favicon.ico"],
};
