import Link from "next/link";
import { CalendarCheck, GraduationCap, LocateFixed, Sun, Timer, Zap } from "lucide-react";
import { emptyFilters, offresHref } from "@/lib/offres";

// Pastilles de filtres rapides. Chaque pastille est un simple lien
// vers la liste des offres avec le bon filtre dans l'adresse.
export default function QuickFilters({ lang, t, variant = "dark" }) {
  const chips = [
    { label: t.near, icon: LocateFixed, href: `/${lang}/offres?proche=1` },
    { label: t.urgent, icon: Zap, href: offresHref(lang, emptyFilters, { urgent: true }) },
    { label: t.today, icon: CalendarCheck, href: offresHref(lang, emptyFilters, { aujourdhui: true }) },
    { label: t.oneDay, icon: Timer, href: offresHref(lang, emptyFilters, { unJour: true }) },
    { label: t.students, icon: GraduationCap, href: offresHref(lang, emptyFilters, { etudiants: true }) },
    { label: t.seasonal, icon: Sun, href: offresHref(lang, emptyFilters, { type: "saisonnier" }) },
  ];
  const style =
    variant === "dark"
      ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
      : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700";

  return (
    <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {chips.map(({ label, icon: Icon, href }) => (
        <li key={label} className="shrink-0">
          <Link
            href={href}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${style}`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
