import Link from "next/link";
import { X } from "lucide-react";
import { getCategorie } from "@/data/categories";
import { getGouvernorat, gouvernoratName } from "@/data/gouvernorats";
import { offresHref } from "@/lib/offres";

// Les filtres actifs, affichés en pastilles. Un clic sur une pastille retire ce filtre.
export default function ActiveFilters({ lang, filters, dict }) {
  const chips = [];
  const add = (label, change) => chips.push({ label, href: offresHref(lang, filters, change) });

  if (filters.q) add(lang === "en" ? `“${filters.q}”` : `« ${filters.q} »`, { q: "" });
  if (filters.gouvernorat) add(gouvernoratName(getGouvernorat(filters.gouvernorat), lang), { gouvernorat: "" });
  if (filters.categorie) add(getCategorie(filters.categorie)?.name[lang], { categorie: "" });
  if (filters.type) add(dict.types[filters.type], { type: "" });
  if (filters.salaireMin) add(`≥ ${filters.salaireMin} ${dict.currency} ${dict.salaryUnits.jour}`, { salaireMin: 0 });
  for (const perk of filters.avantages) {
    add(dict.perks[perk], { avantages: filters.avantages.filter((p) => p !== perk) });
  }
  if (filters.urgent) add(dict.quick.urgent, { urgent: false });
  if (filters.aujourdhui) add(dict.quick.today, { aujourdhui: false });
  if (filters.unJour) add(dict.quick.oneDay, { unJour: false });
  if (filters.etudiants) add(dict.quick.students, { etudiants: false });

  if (chips.length === 0) return null;

  return (
    <div role="group" className="flex flex-wrap items-center gap-2" aria-label={dict.offers.activeFilters}>
      {chips.map((chip) => (
        <Link
          key={chip.href + chip.label}
          href={chip.href}
          scroll={false}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 py-1.5 ps-3 pe-2 text-sm font-semibold text-brand-800 hover:bg-brand-100"
        >
          {chip.label}
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">{dict.offers.remove}</span>
        </Link>
      ))}
      <Link href={`/${lang}/offres`} scroll={false} className="px-2 text-sm font-bold text-slate-500 hover:text-slate-800">
        {dict.offers.clearAll}
      </Link>
    </div>
  );
}
