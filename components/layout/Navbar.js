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
            ? `rounded-full py-3 text-center text-base font-semibold ${
                code === lang ? "bg-ink text-white" : "bg-ground text-ink"
              }`
            : `rounded-full px-2.5 py-1 text-[13px] font-semibold transition-colors ${
                code === lang ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"
              }`
        }
      >
        {localeNames[code]}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/80 bg-white/75 backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-5">
        <div className="flex items-center gap-2.5">
          <Logo lang={lang} />
          <TunisiaFlag />
        </div>

        <ul className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`rounded-md py-1 text-[15px] transition-colors ${
                  isActive(link.href) ? "font-semibold text-ink" : "text-ink-soft hover:text-ink"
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
            className="hidden items-center rounded-full bg-ground p-0.5 sm:flex"
          >
            {languageButtons(false)}
          </div>

          <Link
            href={`/${lang}/publier`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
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
            className="flex size-11 items-center justify-center rounded-full text-ink hover:bg-ground lg:hidden"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-hairline bg-white lg:hidden">
          <ul className="mx-auto max-w-6xl space-y-1 px-4 py-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`block rounded-2xl px-4 py-3.5 text-xl font-semibold ${
                    isActive(link.href) ? "text-brand-600" : "text-ink hover:bg-ground"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="border-t border-hairline pt-3">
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
