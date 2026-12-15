import { NextResponse } from "next/server";

// Le proxy s'exécute avant chaque page.
// Rôle ici : si l'adresse n'a pas de langue (ex. "/" ou "/offres"),
// on redirige vers /fr/... ou /en/... selon la langue du navigateur.
const locales = ["fr", "en", "ar"];

function getLocale(request) {
  const accept = request.headers.get("accept-language") ?? "";
  // "en-US,en;q=0.9,fr;q=0.8" -> on regarde la première langue préférée
  const first = accept.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  if (first === "ar") return "ar";
  if (first === "en") return "en";
  return "fr";
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  request.nextUrl.pathname = `/${getLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // On ignore les fichiers internes de Next.js et les fichiers statiques (images, icône...).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
