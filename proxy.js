import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Le proxy s'exécute avant chaque page.
// 1. Site public : si l'adresse n'a pas de langue (ex. "/" ou "/offres"),
//    on redirige vers /fr/..., /en/... ou /ar/... selon la langue du navigateur.
// 2. Espace admin (/admin) : on rafraîchit la session Supabase (cookies).
const locales = ["fr", "en", "ar"];

function getLocale(request) {
  const accept = request.headers.get("accept-language") ?? "";
  // "en-US,en;q=0.9,fr;q=0.8" -> on regarde la première langue préférée
  const first = accept.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  if (first === "ar") return "ar";
  if (first === "en") return "en";
  return "fr";
}

async function refreshAdminSession(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let response = NextResponse.next({ request });
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // Vérifie (et renouvelle si besoin) la session. La page admin revérifie de son côté.
  await supabase.auth.getUser();
  return response;
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return refreshAdminSession(request);
  }

  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  request.nextUrl.pathname = `/${getLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // On ignore les fichiers internes de Next.js et les fichiers statiques (images, icône...).
  matcher: ["/((?!_next|.*\\..*).*)"],
};
