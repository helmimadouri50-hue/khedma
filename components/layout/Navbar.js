"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Plus, X } from "lucide-react";
import Logo from "@/components/ui/Logo";

// Client Component : il a besoin de useState (menu mobile ouvert/fermé)
// et de usePathname (savoir sur quelle page on est).
export default function Navbar({ lang, t }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Touche Échap : ferme le menu mobile.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Changer de langue en gardant les filtres de l'adresse (?gouvernorat=sfax...).
  function switchLanguage(event) {
    event.preventDefault();
    setOpen(false);
    router.push(switchHref + window.location.search);
  }

  const links = [
    { href: `/${lang}/offres`, label: t.offers },
    { href: `/${lang}/categories`, label: t.categories },
    { href: `/${lang}/a-propos`, label: t.about },
    { href: `/${lang}/contact`, label: t.contact },
  ];

  // Même page dans l'autre langue : /fr/offres -> /en/offres
  const otherLang = lang === "fr" ? "en" : "fr";
  const switchHref = pathname.replace(/^\/(fr|en)(?=\/|$)/, `/${otherLang}`);

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo lang={lang} />

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-[15px] font-semibold transition-colors ${
                  isActive(link.href)
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href={switchHref}
            hrefLang={otherLang}
            lang={otherLang}
            onClick={switchLanguage}
            className="hidden rounded-lg px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 sm:block"
          >
            {t.language}
          </Link>
          <Link
            href={`/${lang}/publier`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sun-500 px-3.5 py-2.5 text-sm font-bold text-brand-950 shadow-sm transition-colors hover:bg-sun-400 sm:px-4"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span className="sm:hidden">{t.publishShort}</span>
            <span className="hidden sm:inline">{t.publish}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.close : t.menu}
            className="flex size-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 md:hidden"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-slate-200 bg-white md:hidden">
          <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`block rounded-xl px-4 py-3 text-base font-semibold ${
                    isActive(link.href) ? "bg-brand-50 text-brand-700" : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="border-t border-slate-100 pt-2">
              <Link
                href={switchHref}
                hrefLang={otherLang}
                lang={otherLang}
                onClick={switchLanguage}
                className="block rounded-xl px-4 py-3 text-base font-semibold text-slate-700 hover:bg-slate-100"
              >
                {t.language}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
