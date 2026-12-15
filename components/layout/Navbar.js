"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Plus, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import TunisiaFlag from "@/components/ui/TunisiaFlag";
import { localeNames, locales } from "@/lib/locales";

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

  const links = [
    { href: `/${lang}/offres`, label: t.offers },
    { href: `/${lang}/categories`, label: t.categories },
    { href: `/${lang}/a-propos`, label: t.about },
    { href: `/${lang}/contact`, label: t.contact },
  ];

  // Même page dans une autre langue : /fr/offres -> /ar/offres
  const hrefFor = (code) => pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, `/${code}`);

  // Changer de langue en gardant les filtres de l'adresse (?gouvernorat=sfax...).
  function switchLanguage(event, code) {
    event.preventDefault();
    setOpen(false);
    router.push(hrefFor(code) + window.location.search);
  }

  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  // Les 3 boutons de langue : FR | EN | عربي
  const languageButtons = (mobile) =>
    locales.map((code) => (
      <Link
        key={code}
        href={hrefFor(code)}
        hrefLang={code}
        lang={code}
        onClick={(e) => switchLanguage(e, code)}
        aria-current={code === lang ? "true" : undefined}
        className={
          mobile
            ? `rounded-xl py-3 text-center text-base font-bold ${
                code === lang ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700"
              }`
            : `rounded-lg px-2.5 py-1.5 text-sm font-bold transition-colors ${
                code === lang ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"
              }`
        }
      >
        {localeNames[code]}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-2.5">
          <Logo lang={lang} />
          <TunisiaFlag />
        </div>

        <ul className="hidden items-center gap-1 lg:flex">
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
          <div
            role="group"
            aria-label={t.languageLabel}
            className="hidden items-center rounded-xl border border-slate-200 p-0.5 sm:flex"
          >
            {languageButtons(false)}
          </div>

          <Link
            href={`/${lang}/publier`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sun-500 px-3.5 py-2.5 text-sm font-bold text-brand-950 shadow-sm transition-colors hover:bg-sun-400 sm:px-4"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span className="xl:hidden">{t.publishShort}</span>
            <span className="hidden xl:inline">{t.publish}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.close : t.menu}
            className="flex size-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-slate-200 bg-white lg:hidden">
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
            <li className="border-t border-slate-100 pt-3">
              <div role="group" aria-label={t.languageLabel} className="grid grid-cols-3 gap-2">
                {languageButtons(true)}
              </div>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
